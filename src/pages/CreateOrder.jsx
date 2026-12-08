import { Timestamp } from "firebase/firestore";
import OrderForm from "../components/OrderForm";
import { Callout } from "../components/Page";
import ImageUpload from "../components/ImageUpload";
import { Field, TextArea, TextInput, ChoiceList, CategoryPicker, DateTimeField } from "../components/Fields";
import {
    CATEGORIES,
    PRIORITIES,
    ENTRY_OPTIONS,
    HELP,
    TYPES,
    categoryLabel,
    entryLabel,
    priorityLabel,
    formatDateTime,
    toLocalInput,
    checkVisitTime,
} from "../lib/workOrders";

const EMPTY = { category: "", otherText: "", priority: "", entry: "", visitTime: "", description: "", images: [] };

function fromExisting(order) {
    const known = CATEGORIES.some((c) => c.value === (order.category || order.issue));
    const category = order.category || (known ? order.issue : "Other");
    return {
        category,
        otherText: category === "Other" ? order.issue || "" : "",
        priority: order.priority || "",
        entry: order.entry || "",
        visitTime: toLocalInput(order.time),
        description: order.description || "",
        images: order.images || [],
    };
}

function validate(v) {
    const e = {};
    if (!v.category) e.category = "Choose what needs fixing.";
    else if (v.category === "Other" && !v.otherText.trim()) e.otherText = "Tell us what kind of problem it is.";
    if (!v.priority) e.priority = "Choose how urgent this is.";
    if (!v.entry) e.entry = "Choose when maintenance may enter your room.";
    const timeError = checkVisitTime(v.visitTime);
    if (timeError) e.visitTime = timeError;
    if (v.description.trim().length < 5) e.description = "Describe the problem so maintenance knows what to bring.";
    return e;
}

export function RepairForm({ existing }) {
    return (
        <OrderForm
            kind="repair"
            title={TYPES.repair.title}
            subtitle="Something in your room is broken or needs fixing."
            initial={existing ? fromExisting(existing) : EMPTY}
            existing={existing}
            validate={validate}
            intro={
                <Callout tone="warning">
                    <strong>Emergency?</strong> Fire, flooding, a gas smell or anyone in danger — call{" "}
                    <a href={`tel:${HELP.emergency.phone}`}>{HELP.emergency.phone}</a> now. Don't wait for a work order.
                </Callout>
            }
            renderFields={({ values, set, errors }) => (
                <>
                    <Field id="category" label="What needs fixing?" required error={errors.category}>
                        <CategoryPicker
                            id="category"
                            options={CATEGORIES}
                            value={values.category}
                            onChange={(v) => set("category", v)}
                            error={errors.category}
                        />
                    </Field>

                    {values.category === "Other" && (
                        <Field id="otherText" label="What kind of problem is it?" required error={errors.otherText}>
                            <TextInput
                                id="otherText"
                                value={values.otherText}
                                onChange={(v) => set("otherText", v)}
                                placeholder="e.g. Ceiling stain, broken shelf"
                                maxLength={60}
                                error={errors.otherText}
                            />
                        </Field>
                    )}

                    <Field id="description" label="Describe the problem" required error={errors.description}
                        hint="Where is it, what happens, and since when?">
                        <TextArea
                            id="description"
                            value={values.description}
                            onChange={(v) => set("description", v)}
                            placeholder="e.g. The bathroom sink drains very slowly and smells."
                            error={errors.description}
                        />
                    </Field>

                    <Field id="priority" label="How urgent is it?" required error={errors.priority}>
                        <ChoiceList
                            id="priority"
                            options={PRIORITIES}
                            value={values.priority}
                            onChange={(v) => set("priority", v)}
                            error={errors.priority}
                        />
                    </Field>

                    <Field id="entry" label="Permission to enter" required error={errors.entry}
                        hint="Can maintenance come into your room if you're not there?">
                        <ChoiceList
                            id="entry"
                            options={ENTRY_OPTIONS}
                            value={values.entry}
                            onChange={(v) => set("entry", v)}
                            error={errors.entry}
                        />
                    </Field>

                    <Field id="visitTime" label="Preferred visit time" required error={errors.visitTime}
                        hint="Visits happen 8 AM – 6 PM. Maintenance will confirm the actual time.">
                        <DateTimeField
                            id="visitTime"
                            value={values.visitTime}
                            onChange={(v) => set("visitTime", v)}
                            error={errors.visitTime}
                        />
                    </Field>

                    <Field id="images" label="Photos" optional hint="A photo helps maintenance see the problem. Up to 3.">
                        <ImageUpload images={values.images} onChange={(v) => set("images", v)} />
                    </Field>
                </>
            )}
            reviewRows={(v) => [
                ["Problem", v.category === "Other" ? `Other: ${v.otherText}` : categoryLabel(v.category)],
                ["Description", v.description.trim()],
                ["Priority", priorityLabel(v.priority)],
                ["Permission to enter", entryLabel(v.entry)],
                ["Preferred visit", formatDateTime(v.visitTime)],
            ]}
            toRecord={(v) => ({
                category: v.category,
                issue: v.category === "Other" ? v.otherText.trim() : v.category,
                priority: v.priority,
                entry: v.entry,
                time: Timestamp.fromDate(new Date(v.visitTime)),
                description: v.description.trim(),
                images: v.images,
            })}
        />
    );
}

export default function CreateOrder() {
    return <RepairForm />;
}
