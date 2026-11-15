import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/Header";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrder, listenToMessages, sendMessage } from "../../firebase/chat";
import styles from "../css/chat.module.css";

function formatTime(ts) {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const now = new Date();
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    if (d.toDateString() === now.toDateString()) return time;
    return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
}

function ChatThread() {
    const { orderId } = useParams();
    const { user, loading } = useAuth();
    const [order, setOrder] = useState(null);
    const [loadingOrder, setLoadingOrder] = useState(true);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const bottomRef = useRef(null);

    // load the work order this chat belongs to
    useEffect(() => {
        if (!user || loading) return;

        const loadOrder = async () => {
            try {
                const found = await getWorkOrder(orderId);
                // only show the chat if this order belongs to the signed-in tenant
                setOrder(found && found.userId === user.uid ? found : null);
            } catch (err) {
                console.log("failed to load work order", err);
            } finally {
                setLoadingOrder(false);
            }
        };

        loadOrder();
    }, [orderId, user, loading]);

    // live messages
    useEffect(() => {
        if (!user || loading || !order) return;

        const unsubscribe = listenToMessages(orderId, setMessages, (err) => {
            console.log("failed to load messages", err);
            setError("Couldn't load messages.");
        });

        return unsubscribe;
    }, [orderId, user, loading, order]);

    // keep the newest message in view
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async () => {
        const trimmed = text.trim();
        if (!trimmed || sending) return;

        setSending(true);
        setError("");
        setText("");

        try {
            await sendMessage(orderId, user, trimmed);
        } catch (err) {
            console.log("failed to send message", err);
            setError("Message didn't send. Try again.");
            setText(trimmed);
        } finally {
            setSending(false);
        }
    };

    // Enter sends, Shift+Enter adds a new line
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (loading || loadingOrder) return <p>Loading...</p>;

    if (!order) {
        return (
            <div className={styles["thread-page"]}>
                <Header user={user} />
                <p className={styles["not-found"]}>This conversation couldn't be found.</p>
            </div>
        );
    }

    const orderDate = order.time?.toDate
        ? order.time.toDate().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
        : "";

    return (
        <div className={styles["thread-page"]}>
            <Header user={user} />

            <div className={styles["order-summary"]}>
                <div>
                    <p className={styles["summary-label"]}>WORK ORDER</p>
                    <p className={styles["summary-title"]}>{order.issue || "Work order"}</p>
                    {orderDate && <p className={styles["summary-date"]}>{orderDate}</p>}
                </div>
                {order.status && <span className={styles["summary-status"]}>{order.status}</span>}
            </div>

            <div className={styles["messages"]}>
                {messages.length === 0 && (
                    <p className={styles["thread-empty"]}>
                        Send a message about this work order. Maintenance will reply here.
                    </p>
                )}

                {messages.map((msg) => {
                    const mine = msg.senderRole === "tenant" && msg.senderId === user.uid;
                    return (
                        <div key={msg.id} className={mine ? styles["msg-row-mine"] : styles["msg-row-theirs"]}>
                            {!mine && <span className={styles["sender"]}>Maintenance</span>}
                            <div className={mine ? styles["bubble-mine"] : styles["bubble-theirs"]}>{msg.text}</div>
                            <span className={styles["msg-time"]}>{formatTime(msg.createdAt)}</span>
                        </div>
                    );
                })}
                <div ref={bottomRef} />
            </div>

            {error && <p className={styles["error"]}>{error}</p>}

            <div className={styles["composer"]}>
                <textarea
                    className={styles["composer-input"]}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Write a message..."
                    rows={1}
                    aria-label="Message"
                />
                <button
                    className={styles["send"]}
                    onClick={handleSend}
                    disabled={!text.trim() || sending}
                >
                    Send
                </button>
            </div>
        </div>
    );
}

export default ChatThread;
