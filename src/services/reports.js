import {
  addDoc, collection, deleteDoc, doc, onSnapshot, query,
  serverTimestamp, updateDoc, where,
} from "firebase/firestore";
import { db } from "../firebase";

const reportsCol = collection(db, "reports");
const notifCol = collection(db, "notifications");

const millis = (t) => t?.toMillis?.() ?? Date.now();
const newestFirst = (a, b) => millis(b.createdAt) - millis(a.createdAt);
const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// ---------- Reports ----------
export async function createReport(data) {
  const ref = await addDoc(reportsCol, {
    ...data,
    status: "New",
    adminRemark: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

// Student: only their own reports (matches the security rule)
export const subscribeMyReports = (uid, cb) =>
  onSnapshot(query(reportsCol, where("createdBy", "==", uid)), (snap) =>
    cb(toList(snap).sort(newestFirst))
  );

// Admin: everything
export const subscribeAllReports = (cb) =>
  onSnapshot(reportsCol, (snap) => cb(toList(snap).sort(newestFirst)));

export const subscribeReport = (id, cb) =>
  onSnapshot(
    doc(db, "reports", id),
    (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    () => cb(null)
  );

export const deleteReport = (id) => deleteDoc(doc(db, "reports", id));

// ---------- Notifications ----------
const notify = (report, message) =>
  addDoc(notifCol, {
    userId: report.createdBy,
    reportId: report.id,
    message,
    read: false,
    createdAt: serverTimestamp(),
  });

// Admin opens a New report -> auto-advance to Viewed
export async function markViewed(report) {
  await updateDoc(doc(db, "reports", report.id), { status: "Viewed", updatedAt: serverTimestamp() });
  await notify(report, `Your report "${report.title}" is now Viewed.`);
}

export async function updateStatus(report, status, remark) {
  await updateDoc(doc(db, "reports", report.id), {
    status, adminRemark: remark, updatedAt: serverTimestamp(),
  });
  await notify(
    report,
    status !== report.status
      ? `Your report "${report.title}" is now ${status}.`
      : `The admin added a remark to "${report.title}".`
  );
}
export async function rejectReport(report, reason) {
  await updateDoc(doc(db, "reports", report.id), {
    status: "Rejected", adminRemark: reason, updatedAt: serverTimestamp(),
  });
  await notify(report, `Your report "${report.title}" was rejected: ${reason}`);
}

export const subscribeNotifications = (uid, cb) =>
  onSnapshot(query(notifCol, where("userId", "==", uid)), (snap) =>
    cb(toList(snap).sort(newestFirst))
  );

export const markNotificationRead = (id) => updateDoc(doc(db, "notifications", id), { read: true });