import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateProfile, signOut, sendPasswordResetEmail } from "firebase/auth";
import Page, { Callout } from "../components/Page";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import HelpCard from "../components/HelpCard";
import { Field, TextInput, ChoiceList } from "../components/Fields";
import { useAuth } from "../../firebase/AuthContext";
import { auth } from "../../firebase/firebase";
import { useTheme } from "../lib/theme";
import { alertsEnabled, setAlertsEnabled, notificationsSupported } from "../lib/alerts";
import ui from "../css/ui.module.css";

const THEMES = [
    { value: "system", label: "Match my phone", description: "Light or dark, following your device setting" },
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark", description: "Easier on the eyes at night" },
];

function Settings() {
    const { user, refresh } = useAuth();
    const navigate = useNavigate();
    const [theme, setTheme] = useTheme();

    const [name, setName] = useState(user?.displayName || "");
    const [nameState, setNameState] = useState({ saving: false, saved: false, error: "" });

    const [alerts, setAlerts] = useState(alertsEnabled());
    const [permission, setPermission] = useState(notificationsSupported() ? Notification.permission : "unsupported");
    const [resetSent, setResetSent] = useState("");
    const [confirmLogout, setConfirmLogout] = useState(false);

    const isPasswordAccount = user?.providerData?.some((p) => p.providerId === "password");

    const saveName = async () => {
        if (!name.trim()) {
            setNameState({ saving: false, saved: false, error: "Enter your name." });
            return;
        }
        setNameState({ saving: true, saved: false, error: "" });
        try {
            await updateProfile(auth.currentUser, { displayName: name.trim() });
            refresh();
            setNameState({ saving: false, saved: true, error: "" });
        } catch (err) {
            console.log("failed to update name", err);
            setNameState({ saving: false, saved: false, error: "Your name couldn't be saved. Try again." });
        }
    };

    const toggleAlerts = async (on) => {
        setAlerts(on);
        setAlertsEnabled(on);
        if (on && permission === "default") {
            try {
                setPermission(await Notification.requestPermission());
            } catch {
                // older browsers: in-app alerts still work
            }
        }
    };

    const sendReset = async () => {
        try {
            await sendPasswordResetEmail(auth, user.email);
            setResetSent(`We emailed a password reset link to ${user.email}.`);
        } catch {
            setResetSent("The reset email couldn't be sent. Try again later.");
        }
    };

    const logout = async () => {
        await signOut(auth);
        navigate("/", { replace: true });
    };

    return (
        <Page title="Profile & Settings" back>
            <section className={ui["card"]} aria-labelledby="profile-title">
                <p id="profile-title" className={ui["card-title"]}>Profile</p>
                <Field id="name" label="Name" error={nameState.error} hint="Shown on your Home screen and to maintenance staff.">
                    <TextInput
                        id="name"
                        value={name}
                        onChange={(v) => {
                            setName(v);
                            setNameState({ saving: false, saved: false, error: "" });
                        }}
                        autoComplete="name"
                        error={nameState.error}
                    />
                </Field>
                {nameState.saved && <Callout tone="success">Name saved.</Callout>}
                <Button
                    text="Save Name"
                    variant="secondary"
                    onClick={saveName}
                    loading={nameState.saving}
                    disabled={name.trim() === (user?.displayName || "")}
                />
                <div className={ui["rows"]}>
                    <div className={ui["row"]}>
                        <span className={ui["row-label"]}>Email</span>
                        <span className={ui["row-value"]}>{user?.email}</span>
                    </div>
                    <div className={ui["row"]}>
                        <span className={ui["row-label"]}>Signed in with</span>
                        <span className={ui["row-value"]}>{isPasswordAccount ? "Email & password" : "Google"}</span>
                    </div>
                </div>
                {isPasswordAccount && (
                    <>
                        <Button text="Change Password" variant="secondary" onClick={sendReset} />
                        {resetSent && <Callout tone="info">{resetSent}</Callout>}
                    </>
                )}
            </section>

            <section className={ui["card"]} aria-labelledby="alerts-title">
                <p id="alerts-title" className={ui["card-title"]}>Notifications</p>
                <ChoiceList
                    id="alerts"
                    options={[
                        { value: "on", label: "Tell me when a work order changes", description: "e.g. when maintenance schedules a visit or finishes the job" },
                        { value: "off", label: "Don't notify me" },
                    ]}
                    value={alerts ? "on" : "off"}
                    onChange={(v) => toggleAlerts(v === "on")}
                />
                {alerts && permission === "denied" && (
                    <p className={ui["hint"]}>
                        Pop-up notifications are blocked in your browser settings, so you'll see alerts on the Home screen instead.
                    </p>
                )}
                {alerts && permission === "unsupported" && (
                    <p className={ui["hint"]}>This browser can't show pop-up notifications, so alerts appear on your Home screen.</p>
                )}
            </section>

            <section className={ui["card"]} aria-labelledby="theme-title">
                <p id="theme-title" className={ui["card-title"]}>Appearance</p>
                <ChoiceList id="theme" options={THEMES} value={theme} onChange={setTheme} />
            </section>

            <HelpCard />

            <Button text="Log Out" variant="danger" onClick={() => setConfirmLogout(true)} />

            {confirmLogout && (
                <ConfirmDialog
                    title="Log out of Handled?"
                    text="You'll need to log in again to see your work orders."
                    confirmText="Log Out"
                    danger
                    onConfirm={logout}
                    onCancel={() => setConfirmLogout(false)}
                />
            )}
        </Page>
    );
}

export default Settings;
