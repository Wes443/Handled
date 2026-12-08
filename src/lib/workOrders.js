// One place for every word the app uses about work orders, so the same
// thing is always called the same name on every screen.

export const TYPES = {
    repair: { label: "Work Order", short: "Repair", title: "New Work Order" },
    recurring: { label: "Repeat Problem", short: "Repeat problem", title: "Report a Repeat Problem" },
    complaint: { label: "Complaint", short: "Complaint", title: "File a Complaint" },
};

export function typeOf(order) {
    return order?.type && TYPES[order.type] ? order.type : "repair";
}

// status values stored in the database -> what residents see
export const STATUS = {
    pending: { label: "Pending", hint: "Sent to maintenance, waiting to be scheduled" },
    upcoming: { label: "Scheduled", hint: "Maintenance has a visit booked" },
    past: { label: "Completed", hint: "This work order is finished" },
    cancelled: { label: "Cancelled", hint: "You cancelled this work order" },
};

export function statusLabel(status) {
    return STATUS[status]?.label ?? "Pending";
}

export const CATEGORIES = [
    { value: "Plumbing", label: "Plumbing", description: "Leaks, clogs, toilets, water heater" },
    { value: "Electrical", label: "Electrical", description: "Outlets, breakers, sparks, power out" },
    { value: "Lighting", label: "Lighting", description: "Bulbs, fixtures, switches" },
    { value: "HVAC", label: "Heating / AC", description: "Too hot, too cold, thermostat, vents" },
    { value: "Appliance", label: "Appliance", description: "Fridge, stove, microwave, washer, dryer" },
    { value: "Pest control", label: "Pests", description: "Bugs, rodents" },
    { value: "Lock & Keys", label: "Locks & Keys", description: "Lockouts, broken locks, key cards" },
    { value: "Doors & Windows", label: "Doors & Windows", description: "Sticking, broken glass, blinds" },
    { value: "Other", label: "Other", description: "Something not listed — describe it yourself" },
];

export function categoryLabel(value) {
    return CATEGORIES.find((c) => c.value === value)?.label ?? value ?? "Work order";
}

export const PRIORITIES = [
    { value: "low", label: "Low", description: "Can wait a few days — e.g. dripping faucet, loose handle" },
    { value: "medium", label: "Medium", description: "Affects daily life — e.g. clogged sink, one light out" },
    { value: "high", label: "High", description: "Needs a fix within 24 hours — e.g. no hot water, broken lock" },
];

export function priorityLabel(value) {
    return PRIORITIES.find((p) => p.value === value)?.label ?? value;
}

// permission for maintenance to enter the room
export const ENTRY_OPTIONS = [
    { value: "Anytime", label: "Anytime, even if I'm out", short: "Anytime" },
    { value: "Home", label: "Only when I'm home", short: "Only when I'm home" },
    { value: "Call", label: "Call me before entering", short: "Call before entering" },
];

export function entryLabel(value) {
    return ENTRY_OPTIONS.find((e) => e.value === value)?.short ?? value;
}

export const COMPLAINT_REASONS = [
    { value: "MaintenanceAbsent", label: "Maintenance never arrived" },
    { value: "MaintenanceBehavior", label: "Maintenance staff behavior" },
    { value: "VisitDamage", label: "Something was damaged during a visit" },
    { value: "StolenProperty", label: "Stolen property" },
    { value: "Other", label: "Other" },
];

export function complaintLabel(value) {
    return COMPLAINT_REASONS.find((r) => r.value === value)?.label ?? value;
}

export const OCCURRENCES = [
    { value: "2", label: "2 times" },
    { value: "3", label: "3 times" },
    { value: "4", label: "4 times" },
    { value: "5+", label: "5 or more times" },
];

export const FIRST_NOTICED = [
    { value: "week", label: "Within the last week" },
    { value: "month", label: "Within the last month" },
    { value: "months", label: "1–3 months ago" },
    { value: "longer", label: "More than 3 months ago" },
];

export const AFTER_REPAIR = [
    { value: "yes", label: "Yes, it came back after a repair" },
    { value: "no", label: "No, it was never repaired" },
    { value: "unsure", label: "Not sure" },
];

export function labelFrom(list, value) {
    return list.find((o) => o.value === value)?.label ?? value;
}

// maintenance visits happen 8 AM – 6 PM
export const VISIT_HOURS = { start: 8, end: 18 };

// returns an error message, or "" when the visit time is fine
export function checkVisitTime(value) {
    if (!value) return "Pick a preferred visit time.";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "That date doesn't look right.";
    if (d.getTime() < Date.now()) return "That time has already passed. Pick a time in the future.";
    const hour = d.getHours() + d.getMinutes() / 60;
    if (hour < VISIT_HOURS.start || hour > VISIT_HOURS.end) {
        return "Maintenance visits happen between 8 AM and 6 PM.";
    }
    return "";
}

export const HELP = {
    emergency: { label: "Emergency (fire, flooding, gas smell)", phone: "911" },
    police: { label: "UTD Police", phone: "972-883-2222" },
};

// --- what each card / screen shows as the order's title ---
export function orderTitle(order) {
    const type = typeOf(order);
    if (type === "complaint") {
        const first = order.reasons?.[0];
        return first ? complaintLabel(first) : "Complaint";
    }
    const name = order.category === "Other" && order.issue ? order.issue : categoryLabel(order.issue);
    return type === "recurring" ? `${name} (repeat)` : name;
}

// short, human friendly reference number, e.g. "#DV136J"
export function shortId(id) {
    return id ? `#${String(id).slice(0, 6).toUpperCase()}` : "";
}

export function toDate(value) {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value.toDate === "function") return value.toDate();
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
}

// "Today, 2:30 PM", "Tomorrow, 9:00 AM", "Tue, Dec 9, 10:00 AM",
// and the year when it isn't this year: "Wed, Jan 1, 2025, 3:00 AM"
export function formatDateTime(value, { time = true } = {}) {
    const d = toDate(value);
    if (!d) return "";

    const now = new Date();
    const startOfDay = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const dayDiff = Math.round((startOfDay(d) - startOfDay(now)) / 86400000);

    let day;
    if (dayDiff === 0) day = "Today";
    else if (dayDiff === 1) day = "Tomorrow";
    else if (dayDiff === -1) day = "Yesterday";
    else {
        day = d.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
        });
    }

    if (!time) return day;
    const t = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    return `${day}, ${t}`;
}

// value for <input type="datetime-local"> from a Date
export function toLocalInput(date) {
    const d = toDate(date);
    if (!d) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// sort: pending first, then scheduled (soonest first), then the rest newest first
const STATUS_ORDER = { pending: 0, upcoming: 1, past: 2, cancelled: 3 };
export function sortOrders(list) {
    return [...list].sort((a, b) => {
        const s = (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0);
        if (s !== 0) return s;
        const ta = toDate(a.time)?.getTime() ?? 0;
        const tb = toDate(b.time)?.getTime() ?? 0;
        return a.status === "upcoming" ? ta - tb : tb - ta;
    });
}

// builds an .ics calendar file for a scheduled visit and downloads it
export function downloadCalendarEvent(order) {
    const start = toDate(order.time);
    if (!start) return;
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const escape = (s) => String(s ?? "").replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

    const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Handled//Work Orders//EN",
        "BEGIN:VEVENT",
        `UID:${order.id || order.orderId}@handled`,
        `DTSTAMP:${stamp(new Date())}`,
        `DTSTART:${stamp(start)}`,
        `DTEND:${stamp(end)}`,
        `SUMMARY:${escape(`Maintenance visit: ${orderTitle(order)}`)}`,
        `DESCRIPTION:${escape(`Work order ${shortId(order.id || order.orderId)}. ${order.description || ""}`)}`,
        "END:VEVENT",
        "END:VCALENDAR",
    ].join("\r\n");

    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "maintenance-visit.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
