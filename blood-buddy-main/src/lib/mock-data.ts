export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

export const BLOOD_GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export interface Donor {
  id: string;
  name: string;
  age: number;
  bloodGroup: BloodGroup;
  city: string;
  lat: number;
  lng: number;
  lastDonation: string; // ISO
  available: boolean;
  phone: string;
  donations: number;
}

export interface EmergencyRequest {
  id: string;
  patientName: string;
  requesterPhone?: string;
  bloodGroup: BloodGroup;
  units: number;
  urgency: "Normal" | "Critical";
  hospital: string;
  city: string;
  createdAt: string;
  status: "Open" | "Matched" | "Fulfilled";
  priority: boolean;
  priorityScore?: number;
  donatedLiters?: number;
  matchedBank?: string;
}

export interface Camp {
  id: string;
  title: string;
  organizer: string;
  ownerName: string;
  ownerPhone: string;
  purpose: string;
  reward: string;
  date: string;
  time: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  registered: number;
  capacity: number;
}

function dateOffsetFromToday(days: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export interface BloodBank {
  id: string;
  name: string;
  city: string;
  phone: string;
  lat: number;
  lng: number;
  inventory: Record<BloodGroup, number>;
}

export const donors: Donor[] = [
  {
    id: "d1",
    name: "Suresh Reddy",
    age: 28,
    bloodGroup: "O+",
    city: "Nellore",
    lat: 14.4426,
    lng: 79.9865,
    lastDonation: "2025-11-12",
    available: true,
    phone: "+91 98480 12345",
    donations: 7,
  },
  {
    id: "d2",
    name: "Anusha Rao",
    age: 32,
    bloodGroup: "A+",
    city: "Nellore",
    lat: 14.4494,
    lng: 79.9929,
    lastDonation: "2025-08-02",
    available: true,
    phone: "+91 98481 22345",
    donations: 12,
  },
  {
    id: "d3",
    name: "Kiran Kumar",
    age: 24,
    bloodGroup: "B-",
    city: "Kavali",
    lat: 14.9163,
    lng: 79.9945,
    lastDonation: "2026-02-14",
    available: false,
    phone: "+91 98482 32345",
    donations: 3,
  },
  {
    id: "d4",
    name: "Mary Grace",
    age: 30,
    bloodGroup: "AB+",
    city: "Gudur",
    lat: 14.1463,
    lng: 79.8504,
    lastDonation: "2025-09-21",
    available: true,
    phone: "+91 98483 42345",
    donations: 9,
  },
  {
    id: "d5",
    name: "Sai Teja",
    age: 41,
    bloodGroup: "O-",
    city: "Nellore",
    lat: 14.4319,
    lng: 79.9675,
    lastDonation: "2025-07-15",
    available: true,
    phone: "+91 98484 52345",
    donations: 18,
  },
  {
    id: "d6",
    name: "Lakshmi Devi",
    age: 26,
    bloodGroup: "A-",
    city: "Naidupeta",
    lat: 13.9074,
    lng: 79.8945,
    lastDonation: "2025-12-01",
    available: true,
    phone: "+91 98485 62345",
    donations: 5,
  },
];

export const requests: EmergencyRequest[] = [
  {
    id: "r1",
    patientName: "Mr. R. Reddy",
    bloodGroup: "O+",
    units: 2,
    urgency: "Critical",
    hospital: "ACSR Government General Hospital",
    city: "Nellore",
    createdAt: "2026-05-04T08:32:00Z",
    status: "Open",
    priority: false,
  },
  {
    id: "r2",
    patientName: "Ms. K. Kumari",
    bloodGroup: "B-",
    units: 1,
    urgency: "Critical",
    hospital: "Narayana Medical College Hospital",
    city: "Nellore",
    createdAt: "2026-05-04T07:10:00Z",
    status: "Matched",
    priority: false,
  },
  {
    id: "r3",
    patientName: "Mr. A. Naidu",
    bloodGroup: "A+",
    units: 3,
    urgency: "Normal",
    hospital: "Apollo Specialty Hospital",
    city: "Nellore",
    createdAt: "2026-05-03T14:22:00Z",
    status: "Fulfilled",
    priority: false,
  },
];

export const camps: Camp[] = [
  {
    id: "c1",
    title: "Mega Donation Drive",
    organizer: "Red Cross Nellore",
    ownerName: "Dr. Harsha Vardhan",
    ownerPhone: "+91 861 2400 111",
    purpose:
      "Build emergency stock for Nellore hospitals before the summer accident and surgery rush.",
    reward: "Verified donor registration",
    date: dateOffsetFromToday(3),
    time: "09:00 - 17:00",
    address: "VRC Centre",
    city: "Nellore",
    lat: 14.4429,
    lng: 79.9861,
    registered: 142,
    capacity: 300,
  },
  {
    id: "c2",
    title: "Save Lives Camp",
    organizer: "Rotary Club Nellore",
    ownerName: "K. Madhavi",
    ownerPhone: "+91 861 2400 222",
    purpose: "Support urgent O+, A+, and B- requests from local patients in Nellore city.",
    reward: "Verified donor registration",
    date: dateOffsetFromToday(7),
    time: "10:00 - 16:00",
    address: "Nellore Municipal Corporation Hall",
    city: "Nellore",
    lat: 14.4445,
    lng: 79.9882,
    registered: 67,
    capacity: 150,
  },
  {
    id: "c3",
    title: "Corporate Blood Drive",
    organizer: "Kavali Youth Foundation",
    ownerName: "P. Vinay Kumar",
    ownerPhone: "+91 8626 2400 333",
    purpose: "Bring repeat donors from colleges and offices into a verified donation schedule.",
    reward: "Verified donor registration",
    date: dateOffsetFromToday(18),
    time: "08:30 - 14:00",
    address: "Kavali Community Hall",
    city: "Kavali",
    lat: 14.9163,
    lng: 79.9945,
    registered: 89,
    capacity: 200,
  },
];

const fullInventory = (o: Partial<Record<BloodGroup, number>>): Record<BloodGroup, number> => ({
  "A+": 0,
  "A-": 0,
  "B+": 0,
  "B-": 0,
  "AB+": 0,
  "AB-": 0,
  "O+": 0,
  "O-": 0,
  ...o,
});

export const bloodBanks: BloodBank[] = [
  {
    id: "b1",
    name: "Nellore Central Blood Bank",
    city: "Nellore",
    phone: "+91 861 2412 345",
    lat: 14.4426,
    lng: 79.9865,
    inventory: fullInventory({
      "A+": 24,
      "A-": 6,
      "B+": 18,
      "B-": 3,
      "AB+": 8,
      "AB-": 1,
      "O+": 32,
      "O-": 4,
    }),
  },
  {
    id: "b2",
    name: "Narayana Blood Center",
    city: "Nellore",
    phone: "+91 861 6712 889",
    lat: 14.4337,
    lng: 79.9712,
    inventory: fullInventory({
      "A+": 12,
      "A-": 2,
      "B+": 9,
      "B-": 0,
      "AB+": 4,
      "AB-": 1,
      "O+": 18,
      "O-": 2,
    }),
  },
  {
    id: "b3",
    name: "Kavali Blood Services",
    city: "Kavali",
    phone: "+91 8626 2658 850",
    lat: 14.9163,
    lng: 79.9945,
    inventory: fullInventory({
      "A+": 30,
      "A-": 8,
      "B+": 22,
      "B-": 5,
      "AB+": 10,
      "AB-": 3,
      "O+": 40,
      "O-": 9,
    }),
  },
];

export function isEligible(lastDonationISO: string): { eligible: boolean; daysLeft: number } {
  const last = new Date(lastDonationISO).getTime();
  const days = Math.floor((Date.now() - last) / (1000 * 60 * 60 * 24));
  return { eligible: days >= 90, daysLeft: Math.max(0, 90 - days) };
}

// Haversine distance in km
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

// Compatibility for receivers: receiver -> compatible donor groups
export const COMPATIBLE_DONORS: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};
