import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Page, { Loading, LoadError, EmptyState, Callout } from "../components/Page";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import { StatusPill } from "../components/WorkOrder";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrder, listenToMessages, sendMessage } from "../../firebase/chat";
import { useLoader } from "../lib/hooks";
import { compressImage } from "../functions/imageUtils";
import { orderTitle, shortId, formatDateTime } from "../lib/workOrders";
import { Icon, OrderIcon } from "../icons";
import styles from "../css/chat.module.css";

function formatTime(ts) {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const now = new Date();
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    if (d.toDateString() === now.toDateString()) return time;
    return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
}

const newClientId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function ChatThread() {
    const { orderId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    // messages typed on this phone: shown right away, before the server confirms them
    const [outbox, setOutbox] = useState([]);
    const [text, setText] = useState("");
    const [listenError, setListenError] = useState("");
    const [attachError, setAttachError] = useState("");
    const [confirmCall, setConfirmCall] = useState(false);
    const [callRequested, setCallRequested] = useState(false);
    const bottomRef = useRef(null);
    const fileRef = useRef(null);

    const { data: order, loading, error, retry } = useLoader(async () => {
        const found = await getWorkOrder(orderId);
        // only show the chat if this order belongs to the signed-in resident
        return found && found.userId === user.uid ? found : null;
    }, [orderId, user.uid]);

    // live messages
    useEffect(() => {
        if (!order) return;
        const unsubscribe = listenToMessages(orderId, setMessages, (err) => {
            console.log("failed to load messages", err);
            setListenError("Couldn't load new messages. Check your connection.");
        });
        return unsubscribe;
    }, [orderId, order]);

    // keep the newest message in view
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, outbox]);

    const deliver = async (item) => {
        setOutbox((box) => box.map((m) => (m.clientId === item.clientId ? { ...m, failed: false } : m)));
        try {
            await sendMessage(orderId, user, item);
            setOutbox((box) => box.filter((m) => m.clientId !== item.clientId));
        } catch (err) {
            console.log("failed to send message", err);
            setOutbox((box) => box.map((m) => (m.clientId === item.clientId ? { ...m, failed: true } : m)));
        }
    };

    const queue = (item) => {
        const full = { ...item, clientId: newClientId(), createdAt: new Date() };
        setOutbox((box) => [...box, full]);
        deliver(full);
    };

    const handleSend = () => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setText("");
        queue({ text: trimmed });
    };

    const handlePhoto = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        setAttachError("");
        try {
            const image = await compressImage(file);
            queue({ text: text.trim(), image });
            setText("");
        } catch {
            setAttachError("That photo couldn't be read. Try a JPG or PNG.");
        }
    };

    // Enter sends, Shift+Enter adds a new line
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (loading || error || !order) {
        return (
            <Page title="Conversation" back section="chat">
                {loading && <Loading rows={2} />}
                {error && <LoadError what="this conversation" onRetry={retry} error={error} />}
                {!loading && !error && !order && (
                    <EmptyState
                        icon={<Icon.Inbox size={24} />}
                        title="Conversation not found"
                        text="This work order may have been removed, or it belongs to another account."
                        action={<Button text="Back to Messages" onClick={() => navigate("/chat")} />}
                    />
                )}
            </Page>
        );
    }

    // server messages, plus anything still on its way that the server hasn't echoed back yet
    const echoed = new Set(messages.map((m) => m.clientId).filter(Boolean));
    const shown = [
        ...messages,
        ...outbox.filter((m) => !echoed.has(m.clientId)).map((m) => ({ ...m, id: m.clientId, senderRole: "tenant", senderId: user.uid, local: true })),
    ];
    const called = callRequested || order.callbackRequested;
    const failed = new Set(outbox.filter((m) => m.failed).map((m) => m.clientId));

    const composer = (
        <div className={styles["composer"]}>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto} />
            <button className={styles["attach"]} onClick={() => fileRef.current?.click()} aria-label="Attach a photo" title="Attach a photo">
                <Icon.Camera size={22} />
            </button>
            <textarea
                className={styles["composer-input"]}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Write a message…"
                rows={1}
                aria-label="Message"
            />
            <button className={styles["send"]} onClick={handleSend} disabled={!text.trim()} aria-label="Send">
                <Icon.Send size={20} />
            </button>
        </div>
    );

    return (
        <Page back section="chat" hideNav footer={composer}>
            <button className={styles["order-summary"]} onClick={() => navigate(`/orders/${orderId}`)}>
                <span className={styles["summary-icon"]}><OrderIcon order={order} size={20} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                    <span className={styles["summary-label"]}>WORK ORDER {shortId(orderId)}</span>
                    <span className={styles["summary-title"]}>{orderTitle(order)}</span>
                    <span className={styles["summary-date"]}>
                        {order.status === "upcoming" ? `Visit ${formatDateTime(order.time)}` : "Tap to see details"}
                    </span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                    <StatusPill status={order.status} />
                    <Icon.Chevron size={18} />
                </span>
            </button>

            <div className={styles["quick"]}>
                <button className={styles["quick-chip"]} onClick={() => setConfirmCall(true)} disabled={called}>
                    <Icon.Phone size={16} /> {called ? "Call Requested" : "Request a Call"}
                </button>
            </div>

            {listenError && <Callout tone="danger">{listenError}</Callout>}
            {attachError && <Callout tone="danger">{attachError}</Callout>}

            <div className={styles["messages"]} aria-live="polite">
                {shown.length === 0 && (
                    <p className={styles["thread-empty"]}>
                        Send a message about this work order. Maintenance will reply here.
                    </p>
                )}

                {shown.map((msg) => {
                    const mine = msg.senderRole === "tenant" && msg.senderId === user.uid;
                    const isFailed = failed.has(msg.clientId);
                    const sending = !isFailed && (msg.local || msg.pending);
                    return (
                        <div key={msg.id} className={mine ? styles["msg-row-mine"] : styles["msg-row-theirs"]}>
                            {!mine && <span className={styles["sender"]}>Maintenance</span>}
                            <div className={`${mine ? styles["bubble-mine"] : styles["bubble-theirs"]} ${isFailed ? styles["bubble-failed"] : ""}`}>
                                {msg.image && <img className={styles["msg-image"]} src={msg.image} alt="Attached photo" />}
                                {msg.text}
                            </div>
                            <span className={styles["msg-time"]}>
                                {formatTime(msg.createdAt)}
                                {mine && !isFailed && (sending ? " · Sending…" : " · Sent ✓")}
                                {isFailed && (
                                    <>
                                        {" · "}
                                        <button className={styles["retry"]} onClick={() => deliver(outbox.find((m) => m.clientId === msg.clientId))}>
                                            Not sent — Tap to Retry
                                        </button>
                                    </>
                                )}
                            </span>
                        </div>
                    );
                })}
                <div ref={bottomRef} />
            </div>

            {confirmCall && (
                <ConfirmDialog
                    title="Request a call from staff?"
                    text="We'll send a call-back request in this chat. A staff member will phone you about this work order."
                    confirmText="Request a Call"
                    cancelText="Not Now"
                    onConfirm={() => {
                        setConfirmCall(false);
                        queue({ text: "📞 I'd like to talk to a person. Please call me back.", callback: true });
                        setCallRequested(true);
                    }}
                    onCancel={() => setConfirmCall(false)}
                />
            )}
        </Page>
    );
}

export default ChatThread;
