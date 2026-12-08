import GoogleSvg from "./assets/google-logo.svg?react";
import CalendarSvg from "./assets/calendar.svg?react";
import HomeSvg from "./assets/home.svg?react";
import MessageSvg from "./assets/message.svg?react";
import DownSvg from "./assets/down.svg?react";
import PlusSvg from "./assets/plus.svg?react";
import DangerSvg from "./assets/danger.svg?react";
import CheckboxSvg from "./assets/check-box.svg?react";
import UncheckBoxSvg from "./assets/uncheck-box.svg?react";
import UploadSvg from "./assets/upload.svg?react";
import RecurringSvg from "./assets/recurring.svg?react";

export function GoogleLogo(props){
    return <GoogleSvg {...props} />
}

export function Calendar(props){
    return <CalendarSvg {...props} />
}

export function Home(props){
    return <HomeSvg {...props} />
}

export function Message(props){
    return <MessageSvg {...props} />
}

export function Down(props){
    return <DownSvg {...props} />
}

export function Plus(props){
    return <PlusSvg {...props} />
}

export function Danger(props){
    return <DangerSvg {...props} />
}

export function Check(props){
    return <CheckboxSvg {...props} />
}

export function Uncheck(props){
    return <UncheckBoxSvg {...props} />
}

export function Upload(props){
    return <UploadSvg {...props} />
}

export function Recurring(props){
    return <RecurringSvg {...props} />
}

// ---- simple line icons (24x24, drawn with the current text colour) ----
function Line({ size = 20, children, ...props }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            {children}
        </svg>
    );
}

export const Icon = {
    Back: (p) => <Line {...p}><path d="M15 5l-7 7 7 7" /></Line>,
    Chevron: (p) => <Line {...p}><path d="M9 5l7 7-7 7" /></Line>,
    Wrench: (p) => <Line {...p}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z" /></Line>,
    Alert: (p) => <Line {...p}><path d="M12 3.5 2.5 20h19L12 3.5z" /><path d="M12 10v4.5M12 17.5v.1" /></Line>,
    Info: (p) => <Line {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.1" /></Line>,
    Phone: (p) => <Line {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></Line>,
    CheckCircle: (p) => <Line {...p}><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.7 2.7L16 9.8" /></Line>,
    Check: (p) => <Line {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Line>,
    Clock: (p) => <Line {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Line>,
    Camera: (p) => <Line {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></Line>,
    Upload: (p) => <Line {...p}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></Line>,
    Send: (p) => <Line {...p}><path d="M4 12 20 4l-6 16-3-7-7-1z" /></Line>,
    Gear: (p) => <Line {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2.8v2.4M12 18.8v2.4M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7" /></Line>,
    Logout: (p) => <Line {...p}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" /></Line>,
    Repeat: (p) => <Line {...p}><path d="M17 2l3 3-3 3" /><path d="M20 5H8a4 4 0 0 0-4 4v1M7 22l-3-3 3-3" /><path d="M4 19h12a4 4 0 0 0 4-4v-1" /></Line>,
    Flag: (p) => <Line {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></Line>,
    Calendar: (p) => <Line {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></Line>,
    X: (p) => <Line {...p}><path d="M6 6l12 12M18 6 6 18" /></Line>,
    Edit: (p) => <Line {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></Line>,
    Trash: (p) => <Line {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Line>,
    Inbox: (p) => <Line {...p}><path d="M4 13h4l1.5 3h5L16 13h4" /><path d="M5 5h14l1 8v6H4v-6z" /></Line>,
    Moon: (p) => <Line {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></Line>,
    Person: (p) => <Line {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Line>,
    Bell: (p) => <Line {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></Line>,
    Eye: (p) => <Line {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Line>,
    EyeOff: (p) => <Line {...p}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Line>,
    // category icons
    Drop: (p) => <Line {...p}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /></Line>,
    Bolt: (p) => <Line {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></Line>,
    Bulb: (p) => <Line {...p}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></Line>,
    Thermo: (p) => <Line {...p}><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z" /></Line>,
    Fridge: (p) => <Line {...p}><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M6 10h12M9 6v2M9 13v3" /></Line>,
    Bug: (p) => <Line {...p}><rect x="8" y="7" width="8" height="13" rx="4" /><path d="M9 4l1.5 3M15 4l-1.5 3M4 12h4M16 12h4M4 18h4M16 18h4M12 7v13" /></Line>,
    Key: (p) => <Line {...p}><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M16 7l3 3M14 9l2 2" /></Line>,
    Door: (p) => <Line {...p}><path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18M14.5 12v.1" /></Line>,
    Dots: (p) => <Line {...p}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Line>,
};

const CATEGORY_ICONS = {
    Plumbing: Icon.Drop,
    Electrical: Icon.Bolt,
    Lighting: Icon.Bulb,
    HVAC: Icon.Thermo,
    Appliance: Icon.Fridge,
    "Pest control": Icon.Bug,
    "Lock & Keys": Icon.Key,
    "Doors & Windows": Icon.Door,
};

// the icon that represents a work order on cards and headers
export function OrderIcon({ order, ...props }) {
    if (order?.type === "complaint") return <Icon.Flag {...props} />;
    if (order?.type === "recurring") return <Icon.Repeat {...props} />;
    const C = CATEGORY_ICONS[order?.category || order?.issue] || Icon.Wrench;
    return <C {...props} />;
}

export function CategoryIcon({ value, ...props }) {
    const C = CATEGORY_ICONS[value] || Icon.Dots;
    return <C {...props} />;
}
