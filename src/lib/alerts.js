// "Your work order was scheduled" alerts.
// The app remembers the last status it showed you for each work order; when
// one changes (e.g. maintenance schedules it), Home shows a banner, and a
// phone/browser notification too if you turned that on in Settings.
import { orderTitle, statusLabel, formatDateTime } from "./workOrders";

const ALERTS_KEY = "handled-alerts";

export function alertsEnabled() {
    return localStorage.getItem(ALERTS_KEY) !== "off";
}

export function setAlertsEnabled(on) {
    localStorage.setItem(ALERTS_KEY, on ? "on" : "off");
}

export function notificationsSupported() {
    return typeof window !== "undefined" && "Notification" in window;
}

// compares with what was seen last time; returns a list of messages
export function findStatusChanges(userId, orders) {
    const key = `handled-seen-status-${userId}`;
    let seen;
    try {
        seen = JSON.parse(localStorage.getItem(key) || "{}");
    } catch {
        seen = {};
    }

    const changes = [];
    const next = {};
    for (const o of orders) {
        const id = o.orderId || o.id;
        const status = o.status || "pending";
        next[id] = status;
        if (seen[id] && seen[id] !== status && status !== "cancelled") {
            const when = status === "upcoming" ? ` for ${formatDateTime(o.time)}` : "";
            changes.push({
                id,
                text: `${orderTitle(o)} is now ${statusLabel(status).toLowerCase()}${when}.`,
            });
        }
    }
    localStorage.setItem(key, JSON.stringify(next));

    if (changes.length && alertsEnabled() && notificationsSupported() && Notification.permission === "granted") {
        try {
            changes.forEach((c) => new Notification("Handled", { body: c.text, tag: c.id }));
        } catch {
            // some phones only allow notifications from an installed app
        }
    }
    if (changes.length) {
        const queue = getUnreadAlerts().filter((a) => !changes.some((c) => c.id === a.id));
        sessionStorage.setItem(UNREAD_KEY, JSON.stringify([...queue, ...changes]));
    }
    return changes;
}

// alerts not dismissed yet (kept for this visit to the app)
const UNREAD_KEY = "handled-unread-alerts";

export function getUnreadAlerts() {
    try {
        return JSON.parse(sessionStorage.getItem(UNREAD_KEY) || "[]");
    } catch {
        return [];
    }
}

export function clearUnreadAlerts() {
    sessionStorage.removeItem(UNREAD_KEY);
}
