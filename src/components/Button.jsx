import styles from "../css/button.module.css";
import { GoogleLogo, Icon } from "../icons";

const ICONS = {
    google: <GoogleLogo style={{ width: 22, height: 22 }} />,
    plus: <span style={{ fontSize: 22, lineHeight: 1, marginTop: -2 }}>+</span>,
    upload: <Icon.Camera />,
    message: <Icon.Send />,
    edit: <Icon.Edit />,
    cancel: <Icon.X />,
    calendar: <Icon.Calendar />,
    check: <Icon.Check />,
    phone: <Icon.Phone />,
};

// variant: "primary" (main action) | "secondary" | "danger" | "danger-solid" | "google"
export default function Button({
    text,
    onChange,
    onClick,
    icon,
    variant = "primary",
    size,
    disabled,
    loading,
    type = "button",
    ...rest
}) {
    const className = [styles.button, styles[variant], size === "small" ? styles.small : ""].join(" ");

    return (
        <button
            type={type}
            className={className}
            onClick={onClick ?? onChange}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...rest}
        >
            {loading ? <span className={styles.spinner} aria-hidden="true" /> : icon && ICONS[icon]}
            <span>{text}</span>
        </button>
    );
}
