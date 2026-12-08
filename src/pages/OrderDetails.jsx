import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ui from "../css/ui.module.css";
import Page, { Callout, Loading, LoadError, EmptyState } from "../components/Page";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import { StatusPill, PriorityPill } from "../components/WorkOrder";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrder, cancelWorkOrder } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import { Icon } from "../icons";
import {
    STATUS,
    TYPES,
    AFTER_REPAIR,
    FIRST_NOTICED,
    OCCURRENCES,
    typeOf,
    orderTitle,
    shortId,
    formatDateTime,
    entryLabel,
    priorityLabel,
    complaintLabel,
    labelFrom,
    downloadCalendarEvent,
} from "../lib/workOrders";

function Tracker({ status }) {
    const reached = { pending: 1, upcoming: 2, past: 3 }[status] ?? 1;
    const steps = ["Submitted", "Scheduled", "Completed"];
    return (
        <div className={ui["tracker"]} aria-label={`Progress: step ${reached} of 3`}>
            {steps.map((s, i) => (
                <div key={s} className={`${ui["track-step"]} ${i < reached ? ui["track-done"] : ""}`}>
                    <span className={ui["track-bar"]} />
                    {s}
                </div>
            ))}
        </div>
    );
}

function OrderDetails() {
    const { orderId } = useParams();
    const { state } = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [actionError, setActionError] = useState("");
    const [flash, setFlash] = useState(state?.flash || "");

    const { data: order, loading, error, retry } = useLoader(
        async () => {
            const found = await getWorkOrder(orderId);
            return found && found.userId === user.uid ? found : null;
        },
        [orderId, user.uid]
    );

    if (loading || error || !order) {
        return (
            <Page title="Work Order Details" back section="orders">
                {loading && <Loading rows={2} />}
                {error && <LoadError what="this work order" onRetry={retry} error={error} />}
                {!loading && !error && !order && (
                    <EmptyState
                        icon={<Icon.Inbox size={24} />}
                        title="Work order not found"
                        text="It may have been removed, or it belongs to another account."
                        action={<Button text="See My Work Orders" onClick={() => navigate("/orders")} />}
                    />
                )}
            </Page>
        );
    }

    const type = typeOf(order);
    const status = STATUS[order.status] ? order.status : "pending";
    const isPending = status === "pending";
    const reference = shortId(order.orderId || orderId);

    const handleCancel = async () => {
        setCancelling(true);
        setActionError("");
        try {
            await cancelWorkOrder(orderId);
            setConfirmCancel(false);
            setFlash("Your work order was cancelled.");
            retry();
        } catch (err) {
            console.log("failed to cancel", err);
            setActionError("It couldn't be cancelled. Check your connection and try again.");
            setConfirmCancel(false);
        } finally {
            setCancelling(false);
        }
    };

    const rows = [];
    if (type === "repair") {
        rows.push(["Problem", orderTitle(order)]);
        rows.push(["Priority", priorityLabel(order.priority)]);
        rows.push(["Permission to enter", entryLabel(order.entry)]);
        rows.push([status === "upcoming" || status === "past" ? "Visit time" : "Preferred visit", formatDateTime(order.time)]);
    } else if (type === "recurring") {
        rows.push(["Problem", orderTitle(order).replace(" (repeat)", "")]);
        rows.push(["Times in total", labelFrom(OCCURRENCES, order.occurrences ?? order.number)]);
        rows.push(["First started", labelFrom(FIRST_NOTICED, order.firstNoticed)]);
        rows.push(["After a repair?", labelFrom(AFTER_REPAIR, order.afterRepair)]);
    } else {
        rows.push(["Reasons", (order.reasons || []).map(complaintLabel).join("\n")]);
    }
    rows.push(["Description", order.description]);
    rows.push(["Submitted", formatDateTime(order.createdAt ?? (type === "repair" ? null : order.time))]);

    return (
        <Page title={orderTitle(order)} subtitle={`${TYPES[type].label} ${reference}`} back section="orders">
            {flash && (
                <Callout tone="success">
                    {flash}
                    <div className={ui["callout-actions"]}>
                        <button type="button" onClick={() => setFlash("")}>Dismiss</button>
                    </div>
                </Callout>
            )}
            {actionError && <Callout tone="danger">{actionError}</Callout>}

            <div className={`${ui["card"]} ${ui["status-card"]}`}>
                <div className={ui["status-top"]}>
                    <span className={ui["card-title"]}>Status</span>
                    <span style={{ display: "flex", gap: 6 }}>
                        {type === "repair" && <PriorityPill priority={order.priority} />}
                        <StatusPill status={status} />
                    </span>
                </div>
                <p className={ui["hint"]}>{STATUS[status].hint}.</p>
                {status !== "cancelled" && <Tracker status={status} />}

                {status === "upcoming" && (
                    <div className={ui["visit-box"]}>
                        <Icon.Calendar size={24} />
                        <div style={{ flex: 1 }}>
                            <span style={{ fontSize: 12.5, fontWeight: 600 }}>Maintenance visit</span>
                            <strong>{formatDateTime(order.time)}</strong>
                        </div>
                        <Button text="Add to Calendar" size="small" variant="secondary" style={{ width: "auto" }}
                            onClick={() => downloadCalendarEvent({ ...order, id: orderId })} />
                    </div>
                )}
            </div>

            <div className={ui["card"]}>
                <span className={ui["card-title"]}>Details</span>
                <div className={ui["rows"]}>
                    {rows
                        .filter(([, v]) => v)
                        .map(([label, value]) => (
                            <div className={ui["row"]} key={label}>
                                <span className={ui["row-label"]}>{label}</span>
                                <span className={ui["row-value"]}>{value}</span>
                            </div>
                        ))}
                    {order.relatedOrderId && (
                        <div className={ui["row"]}>
                            <span className={ui["row-label"]}>Related work order</span>
                            <button className={ui["text-link"]} onClick={() => navigate(`/orders/${order.relatedOrderId}`)}>
                                {shortId(order.relatedOrderId)}
                            </button>
                        </div>
                    )}
                    <div className={ui["row"]}>
                        <span className={ui["row-label"]}>Reference</span>
                        <span className={ui["row-value"]} style={{ fontWeight: 500, color: "var(--hover-text)" }}>{reference}</span>
                    </div>
                </div>

                {order.images?.length > 0 && (
                    <>
                        <span className={ui["row-label"]}>Photos</span>
                        <div className={ui["photos"]}>
                            {order.images.map((src, i) => (
                                <a key={i} href={src} target="_blank" rel="noreferrer">
                                    <img src={src} alt={`Photo ${i + 1} for this work order`} />
                                </a>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className={ui["stack"]}>
                <Button text="Message Maintenance" icon="message" onClick={() => navigate(`/chat/${orderId}`)} />
                {isPending && (
                    <div className={ui["button-row"]}>
                        <Button text="Edit" variant="secondary" icon="edit" onClick={() => navigate(`/orders/${orderId}/edit`)} />
                        <Button text="Cancel" variant="danger" icon="cancel" onClick={() => setConfirmCancel(true)} />
                    </div>
                )}
                {!isPending && status !== "cancelled" && (
                    <p className={ui["hint"]} style={{ textAlign: "center" }}>
                        This work order is {STATUS[status].label.toLowerCase()}, so it can't be edited. Message maintenance if something changed.
                    </p>
                )}
            </div>

            {confirmCancel && (
                <ConfirmDialog
                    title="Cancel this work order?"
                    text={`${orderTitle(order)} (${reference}) will be cancelled and maintenance won't come for it. You can create a new one any time.`}
                    confirmText="Cancel Work Order"
                    cancelText="Keep It"
                    danger
                    busy={cancelling}
                    onConfirm={handleCancel}
                    onCancel={() => setConfirmCancel(false)}
                />
            )}
        </Page>
    );
}

export default OrderDetails;
