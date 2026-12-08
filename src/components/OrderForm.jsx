import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ui from "../css/ui.module.css";
import Page, { Callout } from "./Page";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import { useAuth } from "../../firebase/AuthContext";
import { createWorkOrder, updateWorkOrder } from "../../firebase/firestore";
import { useDraft, scrollToField } from "../lib/hooks";

// The same two-step flow for every kind of work order:
//   1. fill in the form (labels, required marks, errors next to each field)
//   2. review everything, then submit (or go back and edit)
// Answers are kept as a draft while the resident moves around the app.
export default function OrderForm({
    kind, // "repair" | "recurring" | "complaint"
    title,
    subtitle,
    initial,
    existing, // the work order being edited, if any
    validate, // values -> { field: "message" }
    renderFields, // ({ values, set, errors }) -> JSX
    reviewRows, // values -> [[label, value], ...]
    toRecord, // values -> fields saved to the database
    intro,
}) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const editing = Boolean(existing);
    const draft = useDraft(editing ? null : `handled-draft-${user?.uid}-${kind}`, initial);
    const { values, set } = draft;

    const [step, setStep] = useState("form");
    const [attempted, setAttempted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [confirmDiscard, setConfirmDiscard] = useState(false);

    // once they've tried to continue, errors update live as fields are fixed
    const errors = attempted ? validate(values) : {};
    const errorCount = Object.keys(errors).length;

    const goToReview = () => {
        const found = validate(values);
        setAttempted(true);
        const first = Object.keys(found)[0];
        if (first) {
            scrollToField(`field-${first}`);
            return;
        }
        setStep("review");
        document.querySelector("main")?.scrollTo({ top: 0 });
    };

    const submit = async () => {
        setSubmitting(true);
        setSaveError("");
        try {
            if (editing) {
                const id = existing.orderId || existing.id;
                await updateWorkOrder(id, toRecord(values));
                navigate(`/orders/${id}`, { replace: true, state: { flash: "Your changes were saved." } });
            } else {
                const id = await createWorkOrder({ ...toRecord(values), type: kind, userId: user.uid });
                draft.clear();
                navigate(`/submitted/${id}`, { replace: true, state: { kind } });
            }
        } catch (error) {
            console.log("failed to save work order", error);
            setSaveError(
                navigator.onLine === false
                    ? "You're offline, so this couldn't be sent. Your answers are saved — try again when you're back online."
                    : "This couldn't be sent. Your answers are saved — please try again."
            );
            setSubmitting(false);
        }
    };

    const discard = () => {
        draft.clear();
        setAttempted(false);
        setConfirmDiscard(false);
        if (editing) navigate(-1);
    };

    const stepLabel = step === "form" ? "Step 1 of 2 · Details" : "Step 2 of 2 · Review";

    return (
        <Page
            title={editing ? `Edit ${title.replace(/^(New |Report an? |File an? )/, "")}` : title}
            subtitle={step === "form" ? subtitle : "Check your answers before sending."}
            back={step === "review" ? () => setStep("form") : true}
            section={editing ? "orders" : "home"}
        >
            <div className={ui["steps"]} aria-label={stepLabel}>
                <span className={`${ui["step-bar"]} ${ui["step-bar-on"]}`} />
                <span className={`${ui["step-bar"]} ${step === "review" ? ui["step-bar-on"] : ""}`} />
                <span style={{ marginLeft: 6 }}>{stepLabel}</span>
            </div>

            {step === "form" && (
                <>
                    {draft.wasRestored && (
                        <Callout tone="info">
                            We kept the answers you started earlier.
                            <div className={ui["callout-actions"]}>
                                <button type="button" onClick={() => setConfirmDiscard(true)}>Start Over</button>
                                <button type="button" onClick={draft.dismissRestored}>OK</button>
                            </div>
                        </Callout>
                    )}

                    {intro}

                    <p className={ui["hint"]}>
                        Fields marked <span className={ui["required"]}>*</span> are required.
                    </p>

                    {renderFields({ values, set, errors })}

                    {errorCount > 0 && (
                        <Callout tone="danger">
                            {errorCount === 1 ? "1 answer needs" : `${errorCount} answers need`} your attention above.
                        </Callout>
                    )}

                    <div className={ui["stack"]}>
                        <Button text="Review" onClick={goToReview} icon="check" />
                        {(draft.isDirty || editing) && (
                            <Button
                                text={editing ? "Discard Changes" : "Discard Draft"}
                                variant="secondary"
                                onClick={() => setConfirmDiscard(true)}
                            />
                        )}
                    </div>
                </>
            )}

            {step === "review" && (
                <>
                    <div className={ui["card"]}>
                        <div className={ui["rows"]}>
                            {reviewRows(values)
                                .filter(([, v]) => v !== undefined && v !== null && v !== "")
                                .map(([label, value]) => (
                                    <div className={ui["row"]} key={label}>
                                        <span className={ui["row-label"]}>{label}</span>
                                        <span className={ui["row-value"]}>{value}</span>
                                    </div>
                                ))}
                        </div>
                        {values.images?.length > 0 && (
                            <>
                                <span className={ui["row-label"]}>Photos</span>
                                <div className={ui["photos"]}>
                                    {values.images.map((src, i) => (
                                        <img key={i} src={src} alt={`Attached photo ${i + 1}`} />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {saveError && <Callout tone="danger">{saveError}</Callout>}

                    <div className={ui["stack"]}>
                        <Button
                            text={editing ? "Save Changes" : `Submit ${kind === "complaint" ? "Complaint" : kind === "recurring" ? "Report" : "Work Order"}`}
                            onClick={submit}
                            loading={submitting}
                            icon="message"
                        />
                        <Button text="Edit Answers" variant="secondary" onClick={() => setStep("form")} icon="edit" disabled={submitting} />
                    </div>
                </>
            )}

            {confirmDiscard && (
                <ConfirmDialog
                    title={editing ? "Discard your changes?" : "Discard this draft?"}
                    text={editing ? "The work order will stay the way it was." : "Everything you've filled in on this form will be cleared."}
                    confirmText={editing ? "Discard Changes" : "Discard Draft"}
                    cancelText="Keep Editing"
                    danger
                    onConfirm={discard}
                    onCancel={() => setConfirmDiscard(false)}
                />
            )}
        </Page>
    );
}
