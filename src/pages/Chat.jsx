import { useNavigate } from "react-router-dom";
import Page, { Loading, LoadError, EmptyState } from "../components/Page";
import Button from "../components/Button";
import { StatusPill } from "../components/WorkOrder";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrders } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import { orderTitle, shortId } from "../lib/workOrders";
import HelpCard from "../components/HelpCard";
import { Icon, OrderIcon } from "../icons";
import styles from "../css/chat.module.css";
import ui from "../css/ui.module.css";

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
    const ts = order.lastMessageAt ?? order.createdAt ?? order.time;
    return ts?.toMillis ? ts.toMillis() : 0;
}

function Chat() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const { data, loading, error, retry } = useLoader(async () => {
        const all = await getWorkOrders(user.uid);
        return all.sort((a, b) => sortKey(b) - sortKey(a));
    }, [user.uid]);
    const orders = data || [];

    return (
        <Page title="Messages" subtitle="Each work order has its own conversation with maintenance." section="chat">
            {loading && <Loading label="Loading conversations…" />}
            {!loading && error && <LoadError what="your conversations" onRetry={retry} error={error} />}

            {!loading && !error && orders.length === 0 && (
                <EmptyState
                    icon={<Icon.Send size={22} />}
                    title="No conversations yet"
                    text="Create a work order to start chatting with maintenance about it."
                    action={<Button text="New Work Order" icon="plus" onClick={() => navigate("/create-order")} />}
                />
            )}

            {!loading && !error && orders.length > 0 && (
                <div className={ui["stack"]}>
                    {orders.map((order) => {
                        const id = order.orderId || order.id;
                        return (
                            <button key={id} className={styles["thread-row"]} onClick={() => navigate(`/chat/${id}`)}>
                                <span className={styles["thread-icon"]}><OrderIcon order={order} size={20} /></span>
                                <span className={styles["thread-body"]}>
                                    <span className={styles["row-top"]}>
                                        <span className={styles["row-title"]}>{orderTitle(order)}</span>
                                        <span className={styles["row-time"]}>{formatWhen(order.lastMessageAt ?? order.createdAt ?? order.time)}</span>
                                    </span>
                                    <span className={styles["row-bottom"]}>
                                        <span className={order.lastMessage ? styles["row-preview"] : styles["row-preview-empty"]}>
                                            {order.lastMessage || "No messages yet. Tap to start."}
                                        </span>
                                        <StatusPill status={order.status} />
                                    </span>
                                    <span className={styles["row-ref"]}>{shortId(id)}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}

            <HelpCard />
        </Page>
    );
}

export default Chat;
