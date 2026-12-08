import { db } from "./firebase";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    onSnapshot,
    query,
    orderBy,
    limit,
    serverTimestamp,
} from "firebase/firestore";

// Each work order has its own chat, stored as a "messages" subcollection:
//   Work Orders/{orderId}/messages/{messageId}
// Every message records who sent it (senderRole: "tenant" or "maintenance"),
// so a staff/maintenance view can be added later without changing the data.

const ORDERS = "Work Orders";

export const AUTO_REPLY =
    "Thanks for reaching out! Maintenance has been notified about this work order and will reply here soon.";

export const CALLBACK_REPLY =
    "Got it — a staff member will call you back. If it's an emergency (fire, flooding, gas smell), call 911 now.";

// get a single work order by its id
export async function getWorkOrder(orderId) {
    const snap = await getDoc(doc(db, ORDERS, orderId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// listen for messages in real time; returns a function that stops listening.
// Each message says whether it has reached the server yet ("pending").
export function listenToMessages(orderId, callback, onError) {
    const q = query(collection(db, ORDERS, orderId, "messages"), orderBy("createdAt", "asc"));

    return onSnapshot(
        q,
        { includeMetadataChanges: true },
        (snap) => {
            const messages = snap.docs.map((d) => ({
                id: d.id,
                // "estimate" fills in the time right away for messages still being sent
                ...d.data({ serverTimestamps: "estimate" }),
                pending: d.metadata.hasPendingWrites,
            }));
            callback(messages);
        },
        onError
    );
}

// send a tenant message (text and/or a photo); the first message in a
// thread also gets an automatic reply
export async function sendMessage(orderId, user, { text = "", image = null, clientId, callback = false }) {
    const messagesRef = collection(db, ORDERS, orderId, "messages");

    const existing = await getDocs(query(messagesRef, limit(1)));
    const isFirstMessage = existing.empty;

    await addDoc(messagesRef, {
        text,
        ...(image ? { image } : {}),
        ...(callback ? { callbackRequest: true } : {}),
        clientId: clientId ?? null,
        senderId: user.uid,
        senderRole: "tenant",
        createdAt: serverTimestamp(),
    });

    let lastMessage = text || (image ? "📷 Photo" : "");
    const reply = callback ? CALLBACK_REPLY : isFirstMessage ? AUTO_REPLY : null;

    if (reply) {
        await addDoc(messagesRef, {
            text: reply,
            senderId: "system",
            senderRole: "maintenance",
            createdAt: serverTimestamp(),
        });
        lastMessage = reply;
    }

    // save a preview on the work order so the Chat inbox can show it
    try {
        await updateDoc(doc(db, ORDERS, orderId), {
            lastMessage,
            lastMessageAt: serverTimestamp(),
            ...(callback ? { callbackRequested: true } : {}),
        });
    } catch (error) {
        // the message itself was still sent, only the inbox preview failed
        console.log("couldn't update chat preview", error);
    }
}
