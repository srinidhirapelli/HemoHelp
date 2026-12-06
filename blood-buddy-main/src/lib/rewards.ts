import { donors, type Donor } from "@/lib/mock-data";

export const REGULAR_DONATION_POINTS = 4;
export const EMERGENCY_DONATION_POINTS = 10;
const REWARD_LEDGER_KEY = "hemohelp-reward-ledger";
const REMOVED_TEST_PROFILE_NAMES = new Set(["fake", "cheeku"]);

const campNames = [
  "Mega Donation Drive",
  "Save Lives Camp",
  "Corporate Blood Drive",
  "Emergency Response",
  "College Lifesaver Camp",
];

export interface RewardProfile {
  id: string;
  name: string;
  phone: string;
  rewardCode: string;
  donations: number;
  points: number;
}

export function getDonorRewardCode(donor: Pick<Donor, "id" | "phone">) {
  const phoneSuffix = donor.phone.replace(/\D/g, "").slice(-4).padStart(4, "0");
  return `HH-${donor.id.toUpperCase()}-${phoneSuffix}`;
}

export function normalizeRewardCode(code: string) {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function calculateDonorPoints(donor: Pick<Donor, "donations">) {
  return donor.donations * REGULAR_DONATION_POINTS;
}

export function getDonationHistory(donor: Donor) {
  return Array.from({ length: donor.donations }, (_, index) => {
    const donatedAt = new Date(donor.lastDonation);
    donatedAt.setDate(donatedAt.getDate() - index * 92);
    const emergency = index % 5 === 0;

    return {
      id: `${donor.id}-history-${index}`,
      donorId: donor.id,
      donorName: donor.name,
      campName: campNames[index % campNames.length],
      date: donatedAt.toISOString().slice(0, 10),
      units: 1,
      emergency,
      points: emergency ? EMERGENCY_DONATION_POINTS : REGULAR_DONATION_POINTS,
      certificateId: `HH-CERT-${donor.id.toUpperCase()}-${String(index + 1).padStart(3, "0")}`,
    };
  });
}

export function getAllDonationHistory() {
  return donors.flatMap((donor) => getDonationHistory(donor));
}

export function findDonorByRewardCode(code: string) {
  const normalizedCode = normalizeRewardCode(code);

  return donors.find((donor) => getDonorRewardCode(donor) === normalizedCode);
}

export function getMockRewardProfiles(): RewardProfile[] {
  return donors.map((donor) => ({
    id: donor.id,
    name: donor.name,
    phone: donor.phone.replace(/\D/g, "").slice(-10),
    rewardCode: getDonorRewardCode(donor),
    donations: donor.donations,
    points: calculateDonorPoints(donor),
  }));
}

export function loadStoredRewardProfiles(): RewardProfile[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawProfiles = window.localStorage.getItem(REWARD_LEDGER_KEY);
    const profiles = rawProfiles ? (JSON.parse(rawProfiles) as RewardProfile[]) : [];
    const retainedProfiles = profiles.filter(
      (profile) => !REMOVED_TEST_PROFILE_NAMES.has(profile.name.trim().toLowerCase()),
    );

    if (retainedProfiles.length !== profiles.length) {
      window.localStorage.setItem(REWARD_LEDGER_KEY, JSON.stringify(retainedProfiles));
    }

    return retainedProfiles;
  } catch {
    return [];
  }
}

export function saveRewardProfile(profile: RewardProfile) {
  if (typeof window === "undefined") {
    return;
  }

  const profiles = loadStoredRewardProfiles();
  const codeToSave = normalizeRewardCode(profile.rewardCode);
  const existingIndex = profiles.findIndex(
    (item) => normalizeRewardCode(item.rewardCode) === codeToSave,
  );
  const nextProfiles =
    existingIndex >= 0
      ? profiles.map((item, index) => (index === existingIndex ? profile : item))
      : [profile, ...profiles];

  window.localStorage.setItem(REWARD_LEDGER_KEY, JSON.stringify(nextProfiles));
}

export function creditRewardProfileByCode(code: string, points: number) {
  const normalizedCode = normalizeRewardCode(code);
  const profile = findRewardProfileByCode(normalizedCode);

  if (!profile) {
    return null;
  }

  const updatedProfile: RewardProfile = {
    ...profile,
    donations: profile.donations + 1,
    points: profile.points + points,
  };

  saveRewardProfile(updatedProfile);

  return updatedProfile;
}

export function findRewardProfileByCode(code: string) {
  const normalizedCode = normalizeRewardCode(code);
  const profiles = [...loadStoredRewardProfiles(), ...getMockRewardProfiles()];

  return profiles.find(
    (profile) => normalizeRewardCode(profile.rewardCode) === normalizedCode,
  );
}

export function buildCampRegistrationCode(campId: string, phone: string) {
  const phoneSuffix = phone.replace(/\D/g, "").slice(-4).padStart(4, "0");
  const campSuffix = campId
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(-5)
    .padEnd(5, "0");

  return `HH-${campSuffix}-${phoneSuffix}`;
}
