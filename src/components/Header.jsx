import { useState, useEffect, useRef } from "react";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase/firebase";
import { getInitials } from "../functions/functions";
import styles from "../css/header.module.css";
import { Icon } from "../icons";
import ConfirmDialog from "./ConfirmDialog";

// Top-level screens (Home, Work Orders, Chat) show the Handled logo.
// Screens you drill into show a labelled "Back" button instead.
function Header({ user, back }) {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [confirmLogout, setConfirmLogout] = useState(false);
    const menuRef = useRef(null);

    // close the menu when clicking outside it or pressing Escape
    useEffect(() => {
        if (!menuOpen) return;

        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
        };
        const handleKey = (e) => e.key === "Escape" && setMenuOpen(false);

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, [menuOpen]);

    const goBack = () => {
        if (typeof back === "function") back();
        else if (typeof back === "string") navigate(back);
        else if (window.history.state?.idx > 0) navigate(-1);
        else navigate("/home");
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/", { replace: true });
        } catch (error) {
            console.log("failed to log out", error);
        }
    };

    return (
        <header className={styles["bar"]}>
            {back ? (
                <button type="button" className={styles["back"]} onClick={goBack}>
                    <Icon.Back size={22} />
                    Back
                </button>
            ) : (
                <div className={styles["brand"]}>
                    <span className={styles["logo"]}><Icon.Wrench size={18} /></span>
                    Handled
                </div>
            )}

            <div className={styles["profile"]} ref={menuRef}>
                <button
                    type="button"
                    className={styles["pfp"]}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    aria-label="Account menu"
                >
                    {getInitials(user)}
                </button>

                {menuOpen && (
                    <div className={styles["menu"]} role="menu">
                        <div className={styles["menu-head"]}>
                            {user?.displayName && <p className={styles["menu-name"]}>{user.displayName}</p>}
                            <p className={styles["menu-email"]}>{user?.email}</p>
                        </div>
                        <button role="menuitem" className={styles["menu-item"]} onClick={() => navigate("/settings")}>
                            <Icon.Gear /> Profile & Settings
                        </button>
                        <button
                            role="menuitem"
                            className={`${styles["menu-item"]} ${styles["menu-danger"]}`}
                            onClick={() => {
                                setMenuOpen(false);
                                setConfirmLogout(true);
                            }}
                        >
                            <Icon.Logout /> Log Out
                        </button>
                    </div>
                )}
            </div>

            {confirmLogout && (
                <ConfirmDialog
                    title="Log out of Handled?"
                    text="You'll need to log in again to see your work orders."
                    confirmText="Log Out"
                    danger
                    onConfirm={handleLogout}
                    onCancel={() => setConfirmLogout(false)}
                />
            )}
        </header>
    );
}

export default Header;
