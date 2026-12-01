import { db } from "./firebase-config.js";
import {
  collection, doc, getDoc, getDocs, query, where, runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function getServices() {
  const snap = await getDocs(query(collection(db, "services"), where("active", "==", true)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function getPackages() {
  const snap = await getDocs(query(collection(db, "packages"), where("active", "==", true)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function getStaff() {
  const snap = await getDocs(query(collection(db, "staff"), where("active", "==", true)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Price is computed from the database, not trusted from the browser.
export async function getBookingQuote(b) {
  if (b.bookingType === "package") {
    const pkg = await getDoc(doc(db, "packages", slug(b.packageName)));
    if (!pkg.exists()) throw new Error("UNKNOWN_PACKAGE");
    let total = pkg.data().price;
    if (b.addOn) {
      const a = await getDoc(doc(db, "services", slug(b.addOn)));
      if (!a.exists()) throw new Error("UNKNOWN_SERVICE");
      total += a.data().prices[b.size] || 0;
    }
    return total;
  }
  const svc = await getDoc(doc(db, "services", slug(b.serviceName)));
  if (!svc.exists()) throw new Error("UNKNOWN_SERVICE");
  return svc.data().prices[b.size] || 0;
}

/**
 * b = { bookingType, serviceName | packageName, addOn, size, petName, petType, breed, age,
 *       haircutRequest, notes, groomerName, date:'YYYY-MM-DD', time:'10:30 AM',
 *       ownerName, phone, email }
 * Claims a (groomer, date, time) slot inside a transaction so two people can't book it.
 * "Any Stylist" tries each active groomer until one is free.
 */
export async function createBooking(b) {
  const staff = await getStaff();
  const chosen = staff.find((s) => s.name === b.groomerName);
  const candidates = chosen ? [chosen] : staff;
  const total = await getBookingQuote(b);
  const timeKey = b.time.replace(/[: ]/g, "");

  if (candidates.length === 0) throw new Error("NO_STAFF_AVAILABLE");

  for (const s of candidates) {
    const slotRef = doc(db, "slots", `${s.id}_${b.date}_${timeKey}`);
    const bookingRef = doc(collection(db, "bookings"));
    try {
      await runTransaction(db, async (tx) => {
        if ((await tx.get(slotRef)).exists()) throw new Error("TAKEN");
        tx.set(slotRef, { bookingId: bookingRef.id, staffId: s.id, date: b.date, time: b.time });
        tx.set(bookingRef, {
          code: "B-" + bookingRef.id.slice(0, 6).toUpperCase(),
          bookingType: b.bookingType,
          serviceName: b.serviceName || null,
          packageName: b.packageName || null,
          addOn: b.addOn || null,
          haircutRequest: b.haircutRequest || "",
          notes: b.notes || "",
          size: b.size,
          customer: { name: b.ownerName, phone: b.phone, email: b.email },
          pet: { name: b.petName, type: b.petType, breed: b.breed || "", ageYears: Number(b.age) || 0 },
          staffId: s.id,
          staffName: s.name,
          date: b.date,
          time: b.time,
          total,
          status: "pending",
          paymentStatus: "unpaid",
          createdAt: serverTimestamp()
        });
      });
      return { id: bookingRef.id, code: "B-" + bookingRef.id.slice(0, 6).toUpperCase(), staffName: s.name, total };
    } catch (e) {
      if (e.message !== "TAKEN") throw e;
    }
  }
  throw new Error("SLOT_UNAVAILABLE");
}