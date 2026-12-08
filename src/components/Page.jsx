import ui from "../css/ui.module.css";
import Header from "./Header";
import Navbar from "./Navbar";
import Button from "./Button";
import { useAuth } from "../../firebase/AuthContext";
import { Icon } from "../icons";

// The frame every signed-in screen uses: header, a page title,
// the scrolling content, and the bottom tabs.
export default function Page({ title, subtitle, back, section, children, footer, contentRef, hideNav }) {
    const { user } = useAuth();

    return (
        <div className={ui["frame"]}>
            <div className={ui["page"]}>
                <Header user={user} back={back} />
                <main className={ui["content"]} ref={contentRef}>
                    {title && (
                        <div>
                            <h1 className={ui["page-title"]}>{title}</h1>
                            {subtitle && <p className={ui["page-subtitle"]}>{subtitle}</p>}
                        </div>
                    )}
                    {children}
                </main>
                {footer}
                {!hideNav && <Navbar section={section} />}
            </div>
        </div>
    );
}

// Loading placeholder that keeps the header and tabs on screen.
export function Loading({ label = "Loading…", rows = 3 }) {
    return (
        <div className={ui["loading"]} role="status" aria-live="polite">
            <div className={ui["loading-label"]}>
                <span className={ui["spinner"]} aria-hidden="true" />
                {label}
            </div>
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className={ui["skeleton"]} style={{ opacity: 1 - i * 0.25 }} />
            ))}
        </div>
    );
}

// Shown when something couldn't load, with a way to try again.
export function LoadError({ what = "this page", onRetry, error }) {
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    return (
        <EmptyState
            icon={<Icon.Alert size={24} />}
            title={`Couldn't load ${what}`}
            text={
                offline
                    ? "You seem to be offline. Check your internet connection and try again."
                    : error === "timeout"
                      ? "This is taking longer than usual. Check your connection and try again."
                      : "Something went wrong on our side. Please try again."
            }
            action={onRetry && <Button text="Try Again" onClick={onRetry} variant="secondary" />}
        />
    );
}

export function EmptyState({ icon, title, text, action }) {
    return (
        <div className={ui["empty"]}>
            {icon && <div className={ui["empty-icon"]}>{icon}</div>}
            <p className={ui["empty-title"]}>{title}</p>
            {text && <p className={ui["empty-text"]}>{text}</p>}
            {action && <div className={ui["actions"]}>{action}</div>}
        </div>
    );
}

export function Callout({ tone = "info", icon, children }) {
    const icons = {
        info: <Icon.Info />,
        warning: <Icon.Alert />,
        danger: <Icon.Alert />,
        success: <Icon.CheckCircle />,
    };
    return (
        <div className={`${ui["callout"]} ${ui[`callout-${tone}`]}`} role={tone === "danger" ? "alert" : undefined}>
            {icon ?? icons[tone]}
            <div>{children}</div>
        </div>
    );
}

// full-screen spinner used before we know who is signed in
export function Splash() {
    return (
        <div className={ui["splash"]} role="status" aria-live="polite">
            <span className={ui["spinner"]} aria-hidden="true" />
            <p>Loading Handled…</p>
        </div>
    );
}
