import { Navigate, useParams } from "react-router-dom";
import Page, { Loading, LoadError } from "../components/Page";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrder } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import { typeOf } from "../lib/workOrders";
import { RepairForm } from "./CreateOrder";
import { RecurringForm } from "./RecurringReport";
import { ComplaintForm } from "./Report";

// Opens the right form, filled in, for a work order that is still pending.
export default function EditOrder() {
    const { orderId } = useParams();
    const { user } = useAuth();
    const { data: order, loading, error, retry } = useLoader(() => getWorkOrder(orderId), [orderId]);

    if (loading || error) {
        return (
            <Page title="Edit Work Order" back section="orders">
                {loading ? <Loading rows={2} /> : <LoadError what="this work order" onRetry={retry} error={error} />}
            </Page>
        );
    }

    // only the owner can edit, and only before it's scheduled
    if (!order || order.userId !== user.uid || order.status !== "pending") {
        return <Navigate to={`/orders/${orderId}`} replace />;
    }

    const existing = { ...order, id: orderId };
    const type = typeOf(order);
    if (type === "recurring") return <RecurringForm existing={existing} />;
    if (type === "complaint") return <ComplaintForm existing={existing} />;
    return <RepairForm existing={existing} />;
}
