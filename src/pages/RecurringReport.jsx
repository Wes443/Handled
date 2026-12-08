import { Timestamp } from "firebase/firestore";
import OrderForm from "../components/OrderForm";
import ImageUpload from "../components/ImageUpload";
import { Field, TextArea, Select, ChoiceList, CategoryPicker } from "../components/Fields";
import Page, { Loading } from "../components/Page";
import { useAuth } from "../../firebase/AuthContext";
import { getWorkOrders } from "../../firebase/firestore";
import { useLoader } from "../lib/hooks";
import {
    CATEGORIES,
    OCCURRENCES,
    FIRST_NOTICED,
    AFTER_REPAIR,
    TYPES,
    categoryLabel,
    labelFrom,
    orderTitle,
    statusLabel,
    formatDateTime,
    typeOf,
    shortId,
    toDate,
} from "../lib/workOrders";

const EMPTY = {
    relatedId: "",
    category: "",
    occurrences: "",
    firstNoticed: "",
    afterRepair: "",
    description: "",
    images: [],
};

function fromExisting(order) {
    return {
        relatedId: order.relatedOrderId || "none",
        category: order.category || order.issue || "",
        occurrences: order.occurrences || "",
        firstNoticed: order.firstNoticed || "",
        afterRepair: order.afterRepair || "",
        description: order.description || "",
        images: order.images || [],
    };
}

function validate(v) {
    const e = {};
    if (!v.relatedId) e.relatedId = "Choose the work order this problem belongs to, or pick “It's not listed”.";
    if (v.relatedId === "none" && !v.category) e.category = "Choose what kind of problem keeps happening.";
    if (!v.occurrences) e.occurrences = "Choose how many times it has happened in total.";
    if (v.description.trim().length < 5) e.description = "Describe what keeps happening.";
    return e;
}

export function RecurringForm({ existing }) {
    const { user } = useAuth();
    const { data: orders, loading } = useLoader(() => getWorkOrders(user.uid), [user.uid]);

    if (loading) {
        return (
            <Page title={TYPES.recurring.title} back section="home">
                <Loading label="Loading your past work orders…" rows={2} />
            </Page>
        );
    }

    // earlier repairs the resident can link this report to
    const repairs = (orders || [])
        .filter((o) => typeOf(o) === "repair" && o.status !== "cancelled" && (o.orderId || o.id) !== existing?.id)
        .sort((a, b) => (toDate(b.time)?.getTime() ?? 0) - (toDate(a.time)?.getTime() ?? 0));

    const related = (id) => repairs.find((o) => (o.orderId || o.id) === id);

    const relatedOptions = [
        ...repairs.map((o) => ({
            value: o.orderId || o.id,
            label: `${orderTitle(o)} · ${formatDateTime(o.time, { time: false })} · ${statusLabel(o.status)}`,
        })),
        { value: "none", label: "It's not listed / I never reported it" },
    ];

    return (
        <OrderForm
            kind="recurring"
            title={TYPES.recurring.title}
            subtitle="A problem keeps coming back, even after it was fixed."
            initial={existing ? fromExisting(existing) : EMPTY}
            existing={existing}
            validate={validate}
            renderFields={({ values, set, errors }) => {
                const linked = related(values.relatedId);
                return (
                    <>
                        <Field id="relatedId" label="Which problem keeps happening?" required error={errors.relatedId}
                            hint={repairs.length ? "Pick the earlier work order so you don't have to retype it." : "You don't have earlier work orders yet."}>
                            <Select
                                id="relatedId"
                                options={relatedOptions}
                                value={values.relatedId}
                                onChange={(v) => {
                                    set("relatedId", v);
                                    const o = related(v);
                                    if (o) set("category", o.category || o.issue || "");
                                }}
                                placeholder="Choose a work order…"
                                error={errors.relatedId}
                            />
                        </Field>

                        {linked && (
                            <p style={{ fontSize: 13.5, color: "var(--hover-text)", marginTop: -6 }}>
                                Linked to {shortId(linked.orderId || linked.id)}
                                {linked.description ? ` — “${linked.description.slice(0, 80)}${linked.description.length > 80 ? "…" : ""}”` : ""}
                            </p>
                        )}

                        {values.relatedId === "none" && (
                            <Field id="category" label="What kind of problem is it?" required error={errors.category}>
                                <CategoryPicker
                                    id="category"
                                    options={CATEGORIES}
                                    value={values.category}
                                    onChange={(v) => set("category", v)}
                                    error={errors.category}
                                />
                            </Field>
                        )}

                        <Field id="occurrences" label="How many times has it happened in total?" required
                            error={errors.occurrences} hint="Count the first time too.">
                            <Select
                                id="occurrences"
                                options={OCCURRENCES}
                                value={values.occurrences}
                                onChange={(v) => set("occurrences", v)}
                                placeholder="Select a number…"
                                error={errors.occurrences}
                            />
                        </Field>

                        <Field id="firstNoticed" label="When did it first start?" optional>
                            <Select
                                id="firstNoticed"
                                options={FIRST_NOTICED}
                                value={values.firstNoticed}
                                onChange={(v) => set("firstNoticed", v)}
                                placeholder="Select…"
                            />
                        </Field>

                        <Field id="afterRepair" label="Did it come back after a repair?" optional>
                            <ChoiceList
                                id="afterRepair"
                                options={AFTER_REPAIR}
                                value={values.afterRepair}
                                onChange={(v) => set("afterRepair", v)}
                            />
                        </Field>

                        <Field id="description" label="What keeps happening?" required error={errors.description}
                            hint="How often, and anything that seems to trigger it.">
                            <TextArea
                                id="description"
                                value={values.description}
                                onChange={(v) => set("description", v)}
                                placeholder="e.g. The sink clogs again about a week after each repair."
                                error={errors.description}
                            />
                        </Field>

                        <Field id="images" label="Photos" optional>
                            <ImageUpload images={values.images} onChange={(v) => set("images", v)} />
                        </Field>
                    </>
                );
            }}
            reviewRows={(v) => {
                const linked = related(v.relatedId);
                return [
                    ["Problem", linked ? `${orderTitle(linked)} (${shortId(linked.orderId || linked.id)})` : categoryLabel(v.category)],
                    ["Times in total", labelFrom(OCCURRENCES, v.occurrences)],
                    ["First started", labelFrom(FIRST_NOTICED, v.firstNoticed)],
                    ["After a repair?", labelFrom(AFTER_REPAIR, v.afterRepair)],
                    ["Description", v.description.trim()],
                ];
            }}
            toRecord={(v) => {
                const linked = related(v.relatedId);
                const category = linked ? linked.category || linked.issue : v.category;
                return {
                    relatedOrderId: linked ? linked.orderId || linked.id : null,
                    category,
                    issue: linked?.issue || category,
                    occurrences: v.occurrences,
                    firstNoticed: v.firstNoticed,
                    afterRepair: v.afterRepair,
                    description: v.description.trim(),
                    images: v.images,
                    priority: linked?.priority || "medium",
                    ...(existing ? {} : { time: Timestamp.now() }),
                };
            }}
        />
    );
}

export default function RecurringReport() {
    return <RecurringForm />;
}
