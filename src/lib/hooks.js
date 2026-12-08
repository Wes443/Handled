import { useCallback, useEffect, useRef, useState } from "react";

// Loads data with a time limit, so a slow connection shows a clear
// "couldn't load" message with a Retry button instead of spinning forever.
export function useLoader(load, deps, { timeout = 12000 } = {}) {
    const [attempt, setAttempt] = useState(0);
    const key = JSON.stringify([...deps, attempt]);
    const [state, setState] = useState({ key: null, data: null, error: null });
    const loadRef = useRef(load);

    useEffect(() => {
        loadRef.current = load;
    });

    useEffect(() => {
        let alive = true;

        const timer = setTimeout(() => {
            if (alive) setState((s) => (s.key === key ? s : { key, data: s.data, error: "timeout" }));
        }, timeout);

        Promise.resolve()
            .then(() => loadRef.current())
            .then((data) => {
                if (alive) setState({ key, data, error: null });
            })
            .catch((error) => {
                console.log("failed to load", error);
                if (alive) setState((s) => ({ key, data: s.data, error: error?.message || "error" }));
            })
            .finally(() => clearTimeout(timer));

        return () => {
            alive = false;
            clearTimeout(timer);
        };
    }, [key, timeout]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);
    const loading = state.key !== key;
    return { data: state.data, error: loading ? null : state.error, loading, retry };
}

// Keeps a form's answers in this device's storage while the resident
// moves around the app, so switching tabs never wipes what they typed.
export function useDraft(key, initial) {
    const [restored] = useState(() => {
        if (!key) return null;
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const [values, setValues] = useState(() => ({ ...initial, ...(restored || {}) }));
    const [wasRestored, setWasRestored] = useState(Boolean(restored));
    const skipSave = useRef(false);

    useEffect(() => {
        if (!key) return;
        if (skipSave.current) {
            skipSave.current = false;
            return;
        }
        try {
            const isEmpty = JSON.stringify(values) === JSON.stringify(initial);
            if (isEmpty) localStorage.removeItem(key);
            else localStorage.setItem(key, JSON.stringify(values));
        } catch {
            // storage full (big photos) — the form still works, just no draft
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, values]);

    const set = useCallback((field, value) => {
        setValues((v) => ({ ...v, [field]: value }));
    }, []);

    const clear = useCallback(() => {
        if (key) localStorage.removeItem(key);
        skipSave.current = true;
        setValues(initial);
        setWasRestored(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const isDirty = JSON.stringify(values) !== JSON.stringify(initial);

    return { values, set, setValues, clear, isDirty, wasRestored, dismissRestored: () => setWasRestored(false) };
}

// scrolls to a form field (used to jump to the first missing answer)
export function scrollToField(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const focusable = el.matches("button, input, textarea, select") ? el : el.querySelector("button, input, textarea, select");
    focusable?.focus({ preventScroll: true });
}
