// Run once: npm i firebase-admin && node seed.mjs
// Needs serviceAccountKey.json (Firebase Console > Project settings > Service accounts)
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";

initializeApp({
  credential: cert(JSON.parse(readFileSync("./serviceAccountKey.json", "utf8"))),
});

const db = getFirestore();

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const services = [
  {
    name: "Bath & Brush",
    category: "Essential",
    durationMin: 45,
    prices: { Small: 499, Medium: 699, Large: 899 },
    description: "Gentle bath, blow dry, brush out, and ear cleaning for a fresh finish.",
    active: true,
  },
  {
    name: "Full Groom",
    category: "Grooming",
    durationMin: 90,
    prices: { Small: 699, Medium: 999, Large: 1299 },
    description: "Complete cut and styling tailored to your pet's coat and breed.",
    active: true,
  },
  {
    name: "Nail Trim & Buff",
    category: "Essential",
    durationMin: 15,
    prices: { Small: 199, Medium: 249, Large: 349 },
    description: "Safe claw clipping with smoothing to prevent snagging.",
    active: true,
  },
  {
    name: "Teeth Cleaning",
    category: "Special Treatment",
    durationMin: 30,
    prices: { Small: 199, Medium: 249, Large: 299 },
    description: "Gentle brushing and freshening support for oral hygiene.",
    active: true,
  },
  {
    name: "De-Shedding",
    category: "Special Treatment",
    durationMin: 60,
    prices: { Small: 399, Medium: 549, Large: 699 },
    description: "Reduce loose fur and keep the coat healthy between grooms.",
    active: true,
  },
  {
    name: "Puppy's First Groom",
    category: "Special Treatment",
    durationMin: 45,
    prices: { Small: 299, Medium: 399, Large: 499 },
    description: "A calm, gentle introduction to grooming for new pets.",
    active: true,
  },
];

const packages = [
  {
    name: "Everyday Clean",
    petType: "Dog",
    price: 1199,
    tag: "Dog package",
    featured: false,
    inclusions: ["Bath & brush", "Paw trim", "Ear cleaning", "Light styling finish"],
    includedServices: ["Bath & Brush", "Nail Trim & Buff"],
    active: true,
  },
  {
    name: "Signature Groom",
    petType: "Dog",
    price: 1699,
    tag: "Most popular",
    featured: true,
    inclusions: ["Full groom cut", "De-shedding prep", "Teeth cleaning", "Stylist consultation"],
    includedServices: ["Full Groom", "Nail Trim & Buff"],
    active: true,
  },
  {
    name: "Luxury Coat Care",
    petType: "Dog",
    price: 2199,
    tag: "Dog package",
    featured: false,
    inclusions: ["Full groom with coat treatment", "Deep conditioning", "Nail & paw care", "Styling touch-up"],
    includedServices: ["Full Groom", "Teeth Cleaning", "De-Shedding"],
    active: true,
  },
  {
    name: "Gentle Cat Clean",
    petType: "Cat",
    price: 1099,
    tag: "Cat package",
    featured: false,
    inclusions: ["Gentle bath", "Brush & fluff", "Ear cleaning", "Calm handling"],
    includedServices: ["Bath & Brush", "Teeth Cleaning", "Nail Trim & Buff"],
    active: true,
  },
  {
    name: "Royal Coat Care",
    petType: "Cat",
    price: 1799,
    tag: "Best for long hair",
    featured: true,
    inclusions: ["Breed-specific styling", "Coat conditioning", "Face & paw detailing", "Stylist note included"],
    includedServices: ["Full Groom", "Teeth Cleaning", "De-Shedding", "Nail Trim & Buff"],
    active: true,
  },
  {
    name: "Fresh & Calm",
    petType: "Cat",
    price: 1399,
    tag: "Cat package",
    featured: false,
    inclusions: ["De-shedding brush", "Face clean", "Trim around paws", "Gentle finish"],
    includedServices: ["Bath & Brush", "Teeth Cleaning", "Nail Trim & Buff"],
    active: true,
  },
];

const week = { mon: 8, tue: 8, wed: 8, thu: 8, fri: 0, sat: 0, sun: 0 };

const staff = [
  {
    name: "Rina Hernandez",
    title: "Lead Master Stylist",
    bio: "10+ years of experience in breed styling and detailed finishing touches.",
    photoUrl:
      "https://www.catster.com/wp-content/uploads/2023/11/a-woman-holding-a-cat-on-her-lap-Wanwajee-Weeraphukdee-Shutterstock.jpg",
    specialties: ["Styling", "Dogs", "Cats"],
  },
  {
    name: "Gabriel Gillera",
    title: "Therapeutic & Skin Care Expert",
    bio: "Specializes in sensitive skin, senior pup care, and organic wellness treatments.",
    photoUrl:
      "https://us-en-cdn.square.ncms.io/content/uploads/2024/04/Smiling-groomer-rinsing-dog-after-bath-in-pet-shop.jpeg",
    specialties: ["Sensitive Skin", "Senior Pets"],
  },
  {
    name: "Jann Denise Senido",
    title: "Puppy & Gentle Intro Coach",
    bio: "Helps nervous or first-time pets build confidence and positive grooming habits.",
    photoUrl: "https://img1.wsimg.com/isteam/getty/2203612177",
    specialties: ["Puppies", "Nervous Pets"],
  },
];

const batch = db.batch();

services.forEach((s) => {
  batch.set(db.doc(`services/${slug(s.name)}`), s, { merge: true });
});

packages.forEach((p) => {
  batch.set(db.doc(`packages/${slug(p.name)}`), p, { merge: true });
});

staff.forEach((member) => {
  const memberRef = db.doc(`staff/${slug(member.name)}`);
  batch.set(
    memberRef,
    {
      ...member,
      status: "available",
      rating: null,
      jobsCompleted: 0,
      weeklySchedule: week,
      active: true,
    },
    { merge: true }
  );
  batch.set(
    db.doc(`staff/${slug(member.name)}/private/contact`),
    { email: "", phone: "" },
    { merge: true }
  );
});

batch.set(
  db.doc("settings/shop"),
  {
    timeSlots: ["9:30 AM", "10:30 AM", "11:30 AM", "1:30 PM", "3:30 PM", "4:30 PM"],
    sizes: ["Small", "Medium", "Large"],
    cancellationNoticeHours: 24,
    contactEmail: "hello@pawsikat.com",
  },
  { merge: true }
);

await batch.commit();
console.log("Seeded and merged catalog, staff, and shop settings.");