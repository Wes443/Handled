// Light / dark / follow-the-phone theme, remembered on this device.
import { useEffect, useState } from "react";

const KEY = "handled-theme";
const media = window.matchMedia?.("(prefers-color-scheme: dark)");

export function getThemeChoice() {
    return localStorage.getItem(KEY) || "system";
}

function apply(choice) {
    const dark = choice === "dark" || (choice === "system" && media?.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0E1513" : "#F4F6F5");
}

// call once at start-up
export function initTheme() {
    apply(getThemeChoice());
    media?.addEventListener?.("change", () => apply(getThemeChoice()));
}

export function useTheme() {
    const [choice, setChoice] = useState(getThemeChoice);

    useEffect(() => {
        localStorage.setItem(KEY, choice);
        apply(choice);
    }, [choice]);

    return [choice, setChoice];
}
