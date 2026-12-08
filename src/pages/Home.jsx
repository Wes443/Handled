import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "../css/home.module.css";
import ui from "../css/ui.module.css";
import Page, { Callout, Loading, LoadError, EmptyState } from "../components/Page";
import WorkOrder from "../components/WorkOrder";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrders } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import { Icon } from "../icons";
import { formatDateTime, orderTitle, toDate, HELP, TYPES } from "../lib/workOrders";
import { findStatusChanges, getUnreadAlerts, clearUnreadAlerts, alertsEnabled } from "../lib/alerts";

const ACTIONS = [
    {
        to: "/create-order",
        title: TYPES.repair.title,
        desc: "Something in your room is broken or needs fixing",
        icon: <Icon.Wrench size={24} />,
        tone: "actRepair",
    },
    {
        to: "/report-recurring-issue",
        title: "Repeat Problem",
        desc: "A problem came back after it was fixed",
        icon: <Icon.Repeat size={24} />,
        tone: "actRepeat",
    },
    {
        to: "/report-issue",
        title: "File a Complaint",
        desc: "Missed visit, staff behavior, damage or theft",
        icon: <Icon.Flag size={24} />,
        tone: "actComplaint",
    },
];

function Home() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { state } = useLocation();
    const [alerts, setAlerts] = useState([]);

    const { data, loading, error, retry } = useLoader(async () => {
        const all = await getWorkOrders(user.uid);
        findStatusChanges(user.uid, all);
        if (alertsEnabled()) setAlerts(getUnreadAlerts());

        // the soonest visit that hasn't happened yet
        const now = Date.now();
        const nextVisit = all
            .filter((o) => o.status === "upcoming" && (toDate(o.time)?.getTime() ?? 0) >= now)
            .sort((a, b) => toDate(a.time) - toDate(b.time))[0];
        return { all, nextVisit };
    }, [user.uid]);

    const list = data?.all || [];
    const nextVisit = data?.nextVisit;
    const pending = list
        .filter((o) => (o.status || "pending") === "pending")
        .sort((a, b) => (toDate(b.createdAt ?? b.time)?.getTime() ?? 0) - (toDate(a.createdAt ?? a.time)?.getTime() ?? 0));

    const firstName = user?.displayName?.trim().split(/\s+/)[0];
    const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

    const dismissAlerts = () => {
        clearUnreadAlerts();
        setAlerts([]);
    };

    return (
        <Page section="home">
            <div className={styles["greeting"]}>
                <h1 className={styles["hello"]}>{firstName ? `Hi, ${firstName}` : "Hi there"}</h1>
                <p className={styles["date"]}>{today}</p>
            </div>

            {alerts.length > 0 && (
                <Callout tone="success" icon={<Icon.Bell />}>
                    {alerts.map((a) => (
                        <p key={a.id}>{a.text}</p>
                    ))}
                    <div className={ui["callout-actions"]}>
                        {alerts.length === 1 && (
                            <button type="button" onClick={() => navigate(`/orders/${alerts[0].id}`)}>View</button>
                        )}
                        <button type="button" onClick={dismissAlerts}>Dismiss</button>
                    </div>
                </Callout>
            )}

            {!loading && !error && (nextVisit ? (
                <section className={styles["hero"]} aria-label="Next maintenance visit">
                    <p className={styles["heroLabel"]}>Next maintenance visit</p>
                    <p className={styles["heroBig"]}>{formatDateTime(nextVisit.time)}</p>
                    <p className={styles["heroSub"]}>{orderTitle(nextVisit)}</p>
                    <div className={styles["heroRow"]}>
                        <button className={styles["heroChip"]} onClick={() => navigate(`/orders/${nextVisit.id}`)}>
                            View Details
                        </button>
                        <button className={styles["heroChip"]} onClick={() => navigate(`/chat/${nextVisit.id}`)}>
                            <Icon.Send size={15} /> Message
                        </button>
                    </div>
                </section>
            ) : (
                <div className={styles["noVisit"]}>
                    <span className={styles["noVisitIcon"]}><Icon.Calendar /></span>
                    <span>
                        <strong>No visits scheduled</strong>
                        When maintenance books a time for one of your work orders, it shows up here.
                    </span>
                </div>
            ))}

            <section className={ui["stack"]} aria-labelledby="actions-title">
                <h2 id="actions-title" className={ui["section-title"]}>What do you need?</h2>
                <div className={styles["actions"]}>
                    {ACTIONS.map((a) => (
                        <button key={a.to} className={styles["act"]} onClick={() => navigate(a.to)}>
                            <span className={`${styles["actIcon"]} ${styles[a.tone]}`}>{a.icon}</span>
                            <span className={styles["actText"]}>
                                <span className={styles["actTitle"]}>{a.title}</span>
                                <span className={styles["actDesc"]}>{a.desc}</span>
                            </span>
                            <Icon.Chevron className={styles["chev"]} />
                        </button>
                    ))}
                </div>
            </section>

            <section className={ui["stack"]} aria-labelledby="pending-title">
                <div className={ui["section-head"]}>
                    <h2 id="pending-title" className={ui["section-title"]}>
                        Pending{!loading && !error ? ` (${pending.length})` : ""}
                    </h2>
                    {pending.length > 0 && (
                        <button className={ui["link-button"]} onClick={() => navigate("/orders?status=pending")}>
                            See All <Icon.Chevron size={16} />
                        </button>
                    )}
                </div>

                {loading && <Loading label="Loading your work orders…" rows={2} />}
                {!loading && error && <LoadError what="your work orders" onRetry={retry} error={error} />}
                {!loading && !error && pending.length === 0 && (
                    <EmptyState
                        icon={<Icon.CheckCircle size={24} />}
                        title="No pending work orders"
                        text="Everything you've sent has been scheduled or finished. Need something fixed? Start a new work order above."
                    />
                )}
                {!loading && !error && pending.slice(0, 3).map((order) => (
                    <WorkOrder key={order.id} order={order} highlight={state?.highlight === order.id} />
                ))}
            </section>

            <p className={styles["help"]}>
                <Icon.Phone size={15} /> Emergency? Call <a href={`tel:${HELP.emergency.phone}`}>{HELP.emergency.phone}</a>
            </p>
        </Page>
    );
}

export default Home;
