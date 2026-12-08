import { Timestamp } from "firebase/firestore";
import { Link } from "react-router-dom";
import OrderForm from "../components/OrderForm";
import ImageUpload from "../components/ImageUpload";
import { Field, TextArea, Select, CheckList } from "../components/Fields";
import Page, { Callout, Loading } from "../components/Page";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrders } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import {
    COMPLAINT_REASONS,
    TYPES,
    complaintLabel,
    orderTitle,
    formatDateTime,
    statusLabel,
    shortId,
    typeOf,
    toDate,
} from "../lib/workOrders";

const EMPTY = { reasons: [], relatedId: "", description: "", images: [] };

function fromExisting(order) {
    return {
        reasons: order.reasons || [],
        relatedId: order.relatedOrderId || "",
        description: order.description || "",
        images: order.images || [],
    };
}

function validate(v) {
    const e = {};
    if (v.reasons.length === 0) e.reasons = "Choose at least one reason.";
    if (v.description.trim().length < 5) e.description = "Tell us what happened.";
    return e;
}

export function ComplaintForm({ existing }) {
    const { user } = useAuth();
    const { data: orders, loading } = useLoader(() => getWorkOrders(user.uid), [user.uid]);

    if (loading) {
        return (
            <Page title={TYPES.complaint.title} back section="home">
                <Loading rows={2} />
            </Page>
        );
    }

    const linkable = (orders || [])
        .filter((o) => typeOf(o) === "repair" && (o.orderId || o.id) !== existing?.id)
        .sort((a, b) => (toDate(b.time)?.getTime() ?? 0) - (toDate(a.time)?.getTime() ?? 0));
    const related = (id) => linkable.find((o) => (o.orderId || o.id) === id);

    const relatedOptions = [
        { value: "none", label: "Not about a specific work order" },
        ...linkable.map((o) => ({
            value: o.orderId || o.id,
            label: `${orderTitle(o)} · ${formatDateTime(o.time, { time: false })} · ${statusLabel(o.status)}`,
        })),
    ];

    return (
        <OrderForm
            kind="complaint"
            title={TYPES.complaint.title}
            subtitle="Report a problem with maintenance service, like a missed visit or stolen item."
            initial={existing ? fromExisting(existing) : EMPTY}
            existing={existing}
            validate={validate}
            intro={
                <Callout tone="info">
                    Need something repaired? <Link to="/create-order">Create a work order</Link> instead.
                </Callout>
            }
            renderFields={({ values, set, errors }) => (
                <>
                    <Field id="reasons" label="What is your complaint about?" required error={errors.reasons}
                        hint="Choose all that apply.">
                        <CheckList
                            id="reasons"
                            options={COMPLAINT_REASONS}
                            values={values.reasons}
                            onChange={(v) => set("reasons", v)}
                            error={errors.reasons}
                        />
                    </Field>

                    <Field id="relatedId" label="Related work order" optional
                        hint="Link the visit this is about, so staff can look it up.">
                        <Select
                            id="relatedId"
                            options={relatedOptions}
                            value={values.relatedId}
                            onChange={(v) => set("relatedId", v)}
                            placeholder="Choose a work order…"
                        />
                    </Field>

                    <Field id="description" label="What happened?" required error={errors.description}
                        hint="Include the date and anything staff should know.">
                        <TextArea
                            id="description"
                            value={values.description}
                            onChange={(v) => set("description", v)}
                            placeholder="e.g. My visit was booked for Tuesday at 10 AM but nobody came."
                            error={errors.description}
                        />
                    </Field>

                    <Field id="images" label="Photos" optional>
                        <ImageUpload images={values.images} onChange={(v) => set("images", v)} />
                    </Field>
                </>
            )}
            reviewRows={(v) => {
                const linked = related(v.relatedId);
                return [
                    ["Reasons", v.reasons.map(complaintLabel).join("\n")],
                    ["Related work order", linked ? `${orderTitle(linked)} (${shortId(linked.orderId || linked.id)})` : ""],
                    ["What happened", v.description.trim()],
                ];
            }}
            toRecord={(v) => {
                const linked = related(v.relatedId);
                return {
                    reasons: v.reasons,
                    relatedOrderId: linked ? linked.orderId || linked.id : null,
                    issue: complaintLabel(v.reasons[0]),
                    description: v.description.trim(),
                    images: v.images,
                    ...(existing ? {} : { time: Timestamp.now() }),
                };
            }}
        />
    );
}

export default function Report() {
    return <ComplaintForm />;
}
