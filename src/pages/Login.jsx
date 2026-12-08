import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
} from "firebase/auth";
import { useAuth } from "../../firebase/AuthContext";
import { auth } from "../../firebase/firebase";
import Button from "../components/Button";
import { Splash, Callout } from "../components/Page";
import { Field, TextInput } from "../components/Fields";
import { Icon } from "../icons";
import styles from "../css/login.module.css";
import ui from "../css/ui.module.css";

// Turns Firebase error codes into plain explanations.
function explain(error) {
    switch (error?.code) {
        case "auth/invalid-email":
            return { field: "email", text: "That email address isn't valid. Check it for typos." };
        case "auth/missing-email":
            return { field: "email", text: "Enter your email address." };
        case "auth/missing-password":
            return { field: "password", text: "Enter your password." };
        case "auth/weak-password":
            return { field: "password", text: "Use a password with at least 6 characters." };
        case "auth/email-already-in-use":
            return { field: "email", text: "An account with this email already exists. Log in instead." };
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return { text: "That email and password don't match an account. Check them, or reset your password." };
        case "auth/too-many-requests":
            return { text: "Too many attempts. Wait a minute, then try again." };
        case "auth/network-request-failed":
            return { text: "No internet connection. Check your connection and try again." };
        case "auth/popup-closed-by-user":
        case "auth/cancelled-popup-request":
            return { text: "Google sign-in was closed before it finished." };
        case "auth/popup-blocked":
            return { text: "Your browser blocked the Google sign-in window. Allow pop-ups and try again." };
        default:
            return { text: "Something went wrong. Please try again." };
    }
}

function Login() {
    const { user, loading, refresh } = useAuth();
    const [mode, setMode] = useState("login"); // "login" | "signup" | "reset"
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) navigate("/home", { replace: true });
    }, [user, navigate]);

    const switchMode = (next) => {
        setMode(next);
        setErrors({});
        setNotice("");
    };

    const checkFields = () => {
        const e = {};
        if (mode === "signup" && !name.trim()) e.name = "Enter your name.";
        if (!email.trim()) e.email = "Enter your email address.";
        else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = "That email address isn't valid. Check it for typos.";
        if (mode !== "reset") {
            if (!password) e.password = "Enter your password.";
            else if (mode === "signup" && password.length < 6) e.password = "Use a password with at least 6 characters.";
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setNotice("");
        if (!checkFields()) return;
        setBusy(true);
        try {
            if (mode === "signup") {
                const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
                await updateProfile(cred.user, { displayName: name.trim() });
                refresh();
            } else if (mode === "login") {
                await signInWithEmailAndPassword(auth, email.trim(), password);
            } else {
                await sendPasswordResetEmail(auth, email.trim());
                setNotice(`If an account exists for ${email.trim()}, we've emailed a link to reset the password.`);
                setBusy(false);
                return;
            }
            navigate("/home", { replace: true });
        } catch (err) {
            const { field, text } = explain(err);
            setErrors(field ? { [field]: text } : { form: text });
            setBusy(false);
        }
    };

    const handleGoogleLogin = async () => {
        setErrors({});
        try {
            await signInWithPopup(auth, new GoogleAuthProvider());
            navigate("/home", { replace: true });
        } catch (err) {
            setErrors({ form: explain(err).text });
        }
    };

    if (loading) return <Splash />;

    const titles = {
        login: ["Welcome back", "Log in to see and send your work orders."],
        signup: ["Create your account", "Report repairs in your dorm and track them in one place."],
        reset: ["Reset your password", "Enter your email and we'll send you a reset link."],
    };

    return (
        <div className={ui["frame"]}>
            <div className={ui["page"]}>
                <div className={styles["header"]}>
                    <span className={styles["logo"]}><Icon.Wrench size={30} /></span>
                    <p className={styles["name"]}>Handled</p>
                    <p className={styles["tagline"]}>Dorm repairs, handled.</p>
                </div>

                <form className={styles["content"]} onSubmit={handleSubmit} noValidate>
                    <div>
                        <h1 className={styles["title"]}>{titles[mode][0]}</h1>
                        <p className={ui["page-subtitle"]}>{titles[mode][1]}</p>
                    </div>

                    {errors.form && <Callout tone="danger">{errors.form}</Callout>}
                    {notice && <Callout tone="success">{notice}</Callout>}

                    {mode === "signup" && (
                        <Field id="name" label="Your name" error={errors.name}>
                            <TextInput id="name" value={name} onChange={setName} autoComplete="name"
                                placeholder="e.g. Alex Kim" error={errors.name} />
                        </Field>
                    )}

                    <Field id="email" label="Email" error={errors.email}>
                        <TextInput id="email" type="email" value={email} onChange={setEmail} autoComplete="email"
                            inputMode="email" placeholder="you@utdallas.edu" error={errors.email} />
                    </Field>

                    {mode !== "reset" && (
                        <Field id="password" label="Password" error={errors.password}
                            hint={mode === "signup" ? "At least 6 characters." : undefined}>
                            <div className={styles["password"]}>
                                <TextInput
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={setPassword}
                                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                                    error={errors.password}
                                />
                                <button type="button" className={styles["eye"]} onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}>
                                    {showPassword ? <Icon.EyeOff /> : <Icon.Eye />}
                                </button>
                            </div>
                        </Field>
                    )}

                    {mode === "login" && (
                        <button type="button" className={styles["forgot"]} onClick={() => switchMode("reset")}>
                            Forgot password?
                        </button>
                    )}

                    <Button
                        type="submit"
                        text={{ login: "Log In", signup: "Create Account", reset: "Send Reset Link" }[mode]}
                        loading={busy}
                    />

                    {mode !== "reset" && (
                        <>
                            <div className={styles["or"]}><span>or</span></div>
                            <Button text="Continue with Google" variant="google" onClick={handleGoogleLogin} icon="google" />
                        </>
                    )}

                    <p className={styles["toggle"]}>
                        {mode === "login" && <>Don't have an account? <button type="button" onClick={() => switchMode("signup")}>Sign Up</button></>}
                        {mode === "signup" && <>Already have an account? <button type="button" onClick={() => switchMode("login")}>Log In</button></>}
                        {mode === "reset" && <>Remembered it? <button type="button" onClick={() => switchMode("login")}>Back to Log In</button></>}
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Login;
