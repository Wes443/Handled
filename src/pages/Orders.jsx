import { useNavigate, useSearchParams } from "react-router-dom";
import styles from "../css/myOrders.module.css";
import ui from "../css/ui.module.css";
import Page, { Loading, LoadError, EmptyState } from "../components/Page";
import Button from "../components/Button";
import WorkOrder from "../components/WorkOrder";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrders } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import { sortOrders } from "../lib/workOrders";
import { Icon } from "../icons";

const FILTERS = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "upcoming", label: "Scheduled" },
    { value: "past", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
];

const EMPTY_TEXT = {
    pending: "Nothing is waiting on maintenance right now.",
    upcoming: "No visits are scheduled yet. Pending work orders move here once maintenance books a time.",
    past: "Finished work orders will show up here.",
    cancelled: "You haven't cancelled any work orders.",
};

function Orders() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const filter = FILTERS.some((f) => f.value === params.get("status")) ? params.get("status") : "all";

    // one request for everything, then filter on the phone (faster than one request per section)
    const { data, loading, error, retry } = useLoader(() => getWorkOrders(user.uid), [user.uid]);
    const all = sortOrders(data || []);
    const count = (status) => (status === "all" ? all.length : all.filter((o) => (o.status || "pending") === status).length);
    const shown = filter === "all" ? all : all.filter((o) => (o.status || "pending") === filter);

    return (
        <Page
            title="My Work Orders"
            subtitle="Repairs, repeat problems and complaints you've sent. Pending ones are listed first."
            section="orders"
        >
            <div className={styles["filters"]} role="tablist" aria-label="Filter by status">
                {FILTERS.map((f) => (
                    <button
                        key={f.value}
                        role="tab"
                        aria-selected={filter === f.value}
                        className={`${styles["chip"]} ${filter === f.value ? styles["chip-on"] : ""}`}
                        onClick={() => setParams(f.value === "all" ? {} : { status: f.value }, { replace: true })}
                    >
                        {f.label}
                        {!loading && <span className={styles["count"]}>{count(f.value)}</span>}
                    </button>
                ))}
            </div>

            {loading && <Loading label="Loading your work orders…" />}
            {!loading && error && <LoadError what="your work orders" onRetry={retry} error={error} />}

            {!loading && !error && shown.length === 0 && (
                <EmptyState
                    icon={<Icon.Inbox size={24} />}
                    title={all.length === 0 ? "No work orders yet" : `No ${FILTERS.find((f) => f.value === filter).label.toLowerCase()} work orders`}
                    text={all.length === 0 ? "When something in your room needs fixing, create a work order and track it here." : EMPTY_TEXT[filter]}
                    action={<Button text="New Work Order" icon="plus" onClick={() => navigate("/create-order")} />}
                />
            )}

            {!loading && !error && shown.length > 0 && (
                <div className={ui["stack"]}>
                    {shown.map((order) => (
                        <WorkOrder key={order.id} order={order} />
                    ))}
                </div>
            )}
        </Page>
    );
}

export default Orders;
