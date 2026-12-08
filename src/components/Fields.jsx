import ui from "../css/ui.module.css";
import "../css/dropdown.css";
import { Icon, CategoryIcon } from "../icons";
import { toLocalInput } from "../lib/workOrders";

// A labelled form field: the label always stays visible above the answer,
// required fields get a red *, and problems show right under the field.
export function Field({ id, label, required, optional, hint, error, children }) {
    return (
        <div className={ui["field"]} id={`field-${id}`}>
            {label && (
                <label className={ui["label"]} htmlFor={id} id={`${id}-label`}>
                    {label}
                    {required && <span className={ui["required"]} aria-hidden="true">*</span>}
                    {optional && <span className={ui["optional"]}>Optional</span>}
                </label>
            )}
            {hint && <p className={ui["hint"]} id={`${id}-hint`}>{hint}</p>}
            {children}
            {error && (
                <p className={ui["field-error"]} id={`${id}-error`} role="alert">
                    <Icon.Alert size={16} /> {error}
                </p>
            )}
        </div>
    );
}

function describedBy(id, hint, error) {
    return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

export function TextArea({ id, value, onChange, placeholder, error, hint, maxLength = 1000 }) {
    return (
        <>
            <textarea
                id={id}
                className={`${ui["control"]} ${ui["textarea"]} ${error ? ui["control-invalid"] : ""}`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                maxLength={maxLength}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy(id, hint, error)}
            />
            {value.length > maxLength * 0.8 && (
                <span className={ui["counter"]}>{value.length}/{maxLength}</span>
            )}
        </>
    );
}

export function TextInput({ id, value, onChange, placeholder, error, hint, ...rest }) {
    return (
        <input
            id={id}
            className={`${ui["control"]} ${error ? ui["control-invalid"] : ""}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy(id, hint, error)}
            {...rest}
        />
    );
}

// Radio "cards": each option can carry a short explanation.
export function ChoiceList({ id, name, options, value, onChange, error }) {
    return (
        <div className={ui["choices"]} role="radiogroup" aria-labelledby={`${id}-label`} aria-invalid={Boolean(error)}>
            {options.map((opt, i) => {
                const selected = opt.value === value;
                return (
                    <label
                        key={opt.value}
                        className={`${ui["choice"]} ${selected ? ui["choice-selected"] : ""} ${error ? ui["control-invalid"] : ""}`}
                    >
                        <input
                            type="radio"
                            id={i === 0 ? id : undefined}
                            name={name || id}
                            value={opt.value}
                            checked={selected}
                            onChange={() => onChange(opt.value)}
                        />
                        <span className={ui["choice-text"]}>
                            <span className={ui["choice-label"]}>{opt.label}</span>
                            {opt.description && <span className={ui["choice-desc"]}>{opt.description}</span>}
                        </span>
                    </label>
                );
            })}
        </div>
    );
}

// Checkboxes (more than one answer allowed).
export function CheckList({ id, options, values, onChange, error }) {
    const toggle = (v) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);

    return (
        <div className={ui["choices"]} role="group" aria-labelledby={`${id}-label`}>
            {options.map((opt, i) => {
                const selected = values.includes(opt.value);
                return (
                    <label
                        key={opt.value}
                        className={`${ui["choice"]} ${selected ? ui["choice-selected"] : ""} ${error ? ui["control-invalid"] : ""}`}
                    >
                        <input
                            type="checkbox"
                            id={i === 0 ? id : undefined}
                            checked={selected}
                            onChange={() => toggle(opt.value)}
                        />
                        <span className={ui["choice-text"]}>
                            <span className={ui["choice-label"]}>{opt.label}</span>
                            {opt.description && <span className={ui["choice-desc"]}>{opt.description}</span>}
                        </span>
                    </label>
                );
            })}
        </div>
    );
}

// Picture tiles for choosing what kind of repair it is.
export function CategoryPicker({ id, options, value, onChange, error }) {
    return (
        <div className="category-grid" role="radiogroup" aria-labelledby={`${id}-label`}>
            {options.map((opt, i) => {
                const selected = opt.value === value;
                return (
                    <label
                        key={opt.value}
                        className={`category-tile ${selected ? "selected" : ""} ${error ? "invalid" : ""}`}
                        title={opt.description}
                    >
                        <input
                            type="radio"
                            className="visually-hidden"
                            id={i === 0 ? id : undefined}
                            name={id}
                            checked={selected}
                            onChange={() => onChange(opt.value)}
                        />
                        <CategoryIcon value={opt.value} size={24} />
                        <span>{opt.label}</span>
                    </label>
                );
            })}
        </div>
    );
}

// Native select with a visible label above it (the label never disappears).
export function Select({ id, options, value, onChange, placeholder = "Select…", error, hint }) {
    return (
        <div className="select-wrap">
            <select
                id={id}
                className={`${ui["control"]} select ${!value ? "select-empty" : ""} ${error ? ui["control-invalid"] : ""}`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy(id, hint, error)}
            >
                <option value="" disabled>
                    {placeholder}
                </option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            <Icon.Chevron className="select-arrow" size={18} />
        </div>
    );
}

// Preferred visit time. Past dates can't be picked and times outside
// maintenance hours are flagged.
export function DateTimeField({ id, value, onChange, error, hint }) {
    const min = toLocalInput(new Date());

    return (
        <div className={`${ui["control"]} datetime ${error ? ui["control-invalid"] : ""}`}>
            <Icon.Calendar size={20} />
            <input
                id={id}
                type="datetime-local"
                value={value}
                min={min}
                step={900}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy(id, hint, error)}
            />
        </div>
    );
}
