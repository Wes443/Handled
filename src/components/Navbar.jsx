import { NavLink } from "react-router-dom";
import styles from "../css/navbar.module.css";
import { Calendar, Message, Home } from "../icons";

// Bottom tabs. The tab you're on is highlighted. Pages you open from a tab
// (like a work order's details) keep that tab highlighted via `section`.
const TABS = [
    { to: "/home", label: "Home", Icon: Home, section: "home" },
    { to: "/orders", label: "Work Orders", Icon: Calendar, section: "orders" },
    { to: "/chat", label: "Chat", Icon: Message, section: "chat" },
];

function Navbar({ section }) {
    return (
        <nav className={styles["navWrap"]} aria-label="Main">
            <div className={styles["bar"]}>
                {TABS.map(({ to, label, Icon, section: s }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `${styles["tab"]} ${(section ? section === s : isActive) ? styles["active"] : ""}`
                        }
                    >
                        <Icon />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}

export default Navbar;
