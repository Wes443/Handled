import { useLocation, useNavigate, useParams } from "react-router-dom";
import Page from "../components/Page";
import Button from "../components/Button";
import ui from "../css/ui.module.css";
import { Icon } from "../icons";
import { shortId } from "../lib/workOrders";

// Shown right after something is sent, so the resident knows it went through.
export default function Submitted() {
    const { orderId } = useParams();
    const { state } = useLocation();
    const navigate = useNavigate();
    const kind = state?.kind || "repair";

    const heading = {
        repair: "Work order submitted",
        recurring: "Repeat problem reported",
        complaint: "Complaint submitted",
    }[kind];

    const next = {
        repair: "Maintenance will review it and schedule a visit. You'll see the time on your Home screen once it's booked.",
        recurring: "Maintenance can see this keeps happening and will follow up. You can track it under Work Orders.",
        complaint: "Housing staff will review your complaint. You can track it under Work Orders or message them in Chat.",
    }[kind];

    return (
        <Page section="home">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12, padding: "28px 8px 8px", animation: "pop-in 250ms ease" }}>
                <div style={{ width: 72, height: 72, borderRadius: 24, display: "grid", placeItems: "center", background: "var(--success-light)", color: "var(--success)" }}>
                    <Icon.CheckCircle size={40} />
                </div>
                <h1 className={ui["page-title"]} role="status">{heading}</h1>
                <p style={{ fontSize: 15 }}>
                    Reference number <strong>{shortId(orderId)}</strong>
                </p>
                <p className={ui["page-subtitle"]} style={{ maxWidth: 330 }}>{next}</p>
            </div>

            <div className={ui["card"]}>
                <p className={ui["card-title"]}>What happens next</p>
                <div className={ui["rows"]}>
                    <div className={ui["row"]}><span className={ui["row-label"]}>Now</span><span className={ui["row-value"]}>Pending — waiting for maintenance</span></div>
                    <div className={ui["row"]}><span className={ui["row-label"]}>Next</span><span className={ui["row-value"]}>Scheduled — a visit is booked</span></div>
                    <div className={ui["row"]}><span className={ui["row-label"]}>Last</span><span className={ui["row-value"]}>Completed</span></div>
                </div>
                <p className={ui["hint"]}>You can edit or cancel it while it's still pending.</p>
            </div>

            <div className={ui["stack"]}>
                <Button text="View Work Order" onClick={() => navigate(`/orders/${orderId}`, { replace: true })} />
                <Button text="Back to Home" variant="secondary" onClick={() => navigate("/home", { replace: true, state: { highlight: orderId } })} />
            </div>
        </Page>
    );
}
