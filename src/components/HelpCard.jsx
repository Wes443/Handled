import styles from "../css/chat.module.css";
import ui from "../css/ui.module.css";
import { Icon } from "../icons";
import { HELP } from "../lib/workOrders";

// Other ways to reach someone, besides chat.
export default function HelpCard() {
    return (
        <section className={ui["card"]} aria-labelledby="help-title">
            <p id="help-title" className={ui["card-title"]}>Need help right now?</p>
            <a className={styles["help-row"]} href={`tel:${HELP.emergency.phone}`}>
                <span className={`${styles["help-icon"]} ${styles["help-danger"]}`}><Icon.Phone /></span>
                <span>
                    <strong>Call {HELP.emergency.phone}</strong>
                    {HELP.emergency.label}
                </span>
            </a>
            <a className={styles["help-row"]} href={`tel:${HELP.police.phone.replace(/-/g, "")}`}>
                <span className={styles["help-icon"]}><Icon.Phone /></span>
                <span>
                    <strong>{HELP.police.label}: {HELP.police.phone}</strong>
                    Safety concerns on campus, any time
                </span>
            </a>
            <div className={styles["help-row"]}>
                <span className={styles["help-icon"]}><Icon.Person /></span>
                <span>
                    <strong>Talk to a person</strong>
                    Open a work order's chat and tap “Request a Call” — staff will phone you back.
                </span>
            </div>
        </section>
    );
}

