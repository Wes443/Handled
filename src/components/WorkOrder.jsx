import { useNavigate } from "react-router-dom";
import styles from "../css/order.module.css";
import ui from "../css/ui.module.css";
import { Icon, OrderIcon } from "../icons";
import { formatDateTime, orderTitle, priorityLabel, typeOf, TYPES } from "../lib/workOrders";

export function StatusPill({ status }) {
    const labels = { pending: "Pending", upcoming: "Scheduled", past: "Completed", cancelled: "Cancelled" };
    const s = labels[status] ? status : "pending";
    return <span className={`${ui["pill"]} ${ui["pill-dot"]} ${ui[`status-${s}`]}`}>{labels[s]}</span>;
}

export function PriorityPill({ priority }) {
    if (!priority) return null;
    return (
        <span className={`${ui["pill"]} ${ui[`priority-${priority}`] || ""}`}>
            {priorityLabel(priority)} priority
        </span>
    );
}

// One work order in a list: what it is, a bit of the description so
// similar orders can be told apart, when, status and priority.
export default function WorkOrder({ order, highlight }) {
    const navigate = useNavigate();
    const id = order.orderId || order.id;
    const type = typeOf(order);
    const description = order.description?.trim();

    const when =
        type === "repair"
            ? `${order.status === "upcoming" ? "Visit" : "Preferred"}: ${formatDateTime(order.time)}`
            : `Sent ${formatDateTime(order.createdAt ?? order.time, { time: false })}`;

    return (
        <button
            type="button"
            className={`${styles["order"]} ${highlight ? styles["highlight"] : ""}`}
            onClick={() => navigate(`/orders/${id}`)}
        >
            <span className={`${styles["icon"]} ${styles[`icon-${type}`] || ""}`}>
                <OrderIcon order={order} size={22} />
            </span>

            <span className={styles["body"]}>
                <span className={styles["title"]}>{orderTitle(order)}</span>
                {description && <span className={styles["desc"]}>{description}</span>}
                <span className={styles["meta"]}>
                    <StatusPill status={order.status} />
                    {type === "repair" ? (
                        <PriorityPill priority={order.priority} />
                    ) : (
                        <span className={`${ui["pill"]} ${ui["type-pill"]}`}>{TYPES[type].short}</span>
                    )}
                </span>
                <span className={styles["meta"]} style={{ marginTop: 2 }}>
                    <Icon.Clock size={14} /> {when}
                </span>
            </span>

            <Icon.Chevron className={styles["chev"]} size={20} />
        </button>
    );
}
