import { db } from "./firebase";
import {
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    where,
    Timestamp,
    orderBy,
    serverTimestamp,
} from "firebase/firestore";

const ORDERS = "Work Orders";

// Every kind of submission (repair, repeat problem, complaint) is saved as a
// work order with a "type", so all of them show up in My Orders, on Home and
// in Chat, and each one gets a status the resident can track.
export async function createWorkOrder(order) {
    const ref = doc(collection(db, ORDERS));
    await setDoc(ref, {
        type: "repair",
        status: "pending",
        ...order,
        orderId: ref.id,
        createdAt: serverTimestamp(),
    });
    return ref.id;
}

// residents can change a work order while it is still pending
export async function updateWorkOrder(orderId, changes) {
    await updateDoc(doc(db, ORDERS, orderId), { ...changes, updatedAt: serverTimestamp() });
}

export async function cancelWorkOrder(orderId) {
    await updateDoc(doc(db, ORDERS, orderId), {
        status: "cancelled",
        cancelledAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}

export async function getWorkOrder(orderId) {
    const snap = await getDoc(doc(db, ORDERS, orderId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

//function that returns all the work orders for a specific user
export async function getWorkOrders(userId) {
    const q = query(collection(db, ORDERS), where("userId", "==", userId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

//function that returns all the works orders with a specific status
export async function getWorkOrdersByStatus(userId, status) {
    const q = query(collection(db, ORDERS), where("userId", "==", userId), where("status", "==", status));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

//function that gets the upcoming work order
export async function getUpcomingWorkOrder(userId) {
    const q = query(
        collection(db, ORDERS),
        where("userId", "==", userId),
        where("status", "==", "upcoming"),
        where("time", ">=", Timestamp.now()),
        orderBy("time", "desc")
    );

    const snap = await getDocs(q);
    if (snap.empty) return null;

    //soonest future visit is last in descending order
    const d = snap.docs[snap.docs.length - 1];
    return { id: d.id, ...d.data() };
}
