import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrders } from "../../firebase/firestore";
import styles from "../css/chat.module.css";

// turns a Firestore Timestamp into "2:14 PM" (today) or "Nov 12" (earlier)
function formatWhen(ts) {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const now = new Date();

    if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// most recent conversation first; orders without messages sort by their date
function sortKey(order) {
    const ts = order.lastMessageAt ?? order.time;
    return ts?.toMillis ? ts.toMillis() : 0;
}

function Chat() {
    const { user, loading } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loadingData, setLoadingData] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || loading) return;

        const loadOrders = async () => {
            try {
                const all = await getWorkOrders(user.uid);
                all.sort((a, b) => sortKey(b) - sortKey(a));
                setOrders(all);
            } catch (error) {
                console.log("failed to load conversations", error);
            } finally {
                setLoadingData(false);
            }
        };

        loadOrders();
    }, [user, loading]);

    if (loading || loadingData) return <p>Loading...</p>;

    return (
        <div className={styles["page"]}>
            <Header user={user} />

            <div className={styles["inbox"]}>
                <h1 className={styles["title"]}>Messages</h1>
                <p className={styles["subtitle"]}>Each work order has its own conversation with maintenance.</p>

                {orders.length === 0 && (
                    <div className={styles["empty"]}>
                        <p className={styles["empty-title"]}>No conversations yet</p>
                        <p className={styles["empty-text"]}>Create a work order to start chatting with maintenance.</p>
                        <button className={styles["primary"]} onClick={() => navigate("/create-order")}>
                            + New request
                        </button>
                    </div>
                )}

                {orders.map((order) => {
                    const id = order.orderId || order.id;
                    return (
                        <button key={id} className={styles["thread-row"]} onClick={() => navigate(`/chat/${id}`)}>
                            <div className={styles["row-top"]}>
                                <span className={styles["row-title"]}>{order.issue || "Work order"}</span>
                                <span className={styles["row-time"]}>{formatWhen(order.lastMessageAt ?? order.time)}</span>
                            </div>
                            <div className={styles["row-bottom"]}>
                                <span className={order.lastMessage ? styles["row-preview"] : styles["row-preview-empty"]}>
                                    {order.lastMessage || "No messages yet. Tap to start."}
                                </span>
                                {order.status && <span className={styles["status"]}>{order.status}</span>}
                            </div>
                        </button>
                    );
                })}
            </div>

            <Navbar />
        </div>
    );
}

export default Chat;
