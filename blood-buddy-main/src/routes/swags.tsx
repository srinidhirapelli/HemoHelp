import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DonorQrCard } from "@/components/DonorQrCard";
import {
  findRewardProfileByCode,
  getMockRewardProfiles,
  loadStoredRewardProfiles,
  type RewardProfile,
} from "@/lib/rewards";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Droplet,
  Gift,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Trophy,
} from "lucide-react";

export const Route = createFileRoute("/swags")({
  head: () => ({
    meta: [
      { title: "Rewards - HemoHelp" },
      {
        name: "description",
        content: "Redeem HemoHelp donor reward points for badges, stickers, shirts and more.",
      },
    ],
  }),
  component: SwagsPage,
});

const swagItems = [
  {
    name: "Donor Hero Badge",
    shortName: "Donor Hero Badge",
    points: 50,
    type: "Badge",
    color: "bg-amber-500",
    glow: "bg-amber-100",
    icon: Award,
    detail: "A bright badge for verified HemoHelp heroes.",
  },
  {
    name: "Sticker Pack",
    shortName: "Sticker Pack",
    points: 60,
    type: "Sticker",
    color: "bg-rose-500",
    glow: "bg-rose-100",
    icon: Droplet,
    detail: "Fresh blood-drop stickers for bags, bottles, and laptops.",
  },
  {
    name: "Book",
    shortName: "Book",
    points: 65,
    type: "Book",
    color: "bg-zinc-800",
    glow: "bg-zinc-200",
    icon: BookOpen,
    detail: "A compact lifesaver journal for donor notes.",
  },
  {
    name: "Plant Kit",
    shortName: "Plant Kit",
    points: 70,
    type: "Plant",
    color: "bg-emerald-600",
    glow: "bg-emerald-100",
    icon: Leaf,
    detail: "A green reward kit symbolizing care, growth and donation culture.",
  },
  {
    name: "Cap",
    shortName: "Cap",
    points: 80,
    type: "Cap",
    color: "bg-red-500",
    glow: "bg-red-100",
    icon: Trophy,
    detail: "A clean donor cap for camp days and events.",
  },
  {
    name: "Mug",
    shortName: "Mug",
    points: 90,
    type: "Mug",
    color: "bg-stone-700",
    glow: "bg-stone-200",
    icon: Gift,
    detail: "A premium mug for donors who earn strong recognition points.",
  },
  {
    name: "Shirt",
    shortName: "Shirt",
    points: 100,
    type: "Shirt",
    color: "bg-slate-950",
    glow: "bg-slate-200",
    icon: HeartHandshake,
    detail: "A cool donor tee with bold HemoHelp branding.",
  },
  {
    name: "Premium Quality Hoodie",
    shortName: "Premium Quality Hoodie",
    points: 200,
    type: "Hoodie",
    color: "bg-slate-950",
    glow: "bg-zinc-300",
    icon: ShieldCheck,
    detail: "A premium quality hoodie for top-tier donor champions.",
  },
];

function SwagsPage() {
  const [rewardProfiles, setRewardProfiles] = useState<RewardProfile[]>(getMockRewardProfiles());
  const [selectedProfileId, setSelectedProfileId] = useState(rewardProfiles[0]?.id ?? "");
  const [scannedCode, setScannedCode] = useState("");
  const [redeemedPoints, setRedeemedPoints] = useState(0);
  const [redeemingItem, setRedeemingItem] = useState<(typeof swagItems)[number] | null>(null);
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const profiles = [...loadStoredRewardProfiles(), ...getMockRewardProfiles()];
    setRewardProfiles(profiles);
    setSelectedProfileId((current) => current || profiles[0]?.id || "");
  }, []);

  const selectedProfile =
    rewardProfiles.find((profile) => profile.id === selectedProfileId) ?? rewardProfiles[0];
  const earnedPoints = selectedProfile?.points ?? 0;
  const pointBalance = Math.max(0, earnedPoints - redeemedPoints);
  const rewardCode = selectedProfile?.rewardCode ?? "";

  const selectProfile = (profileId: string) => {
    setSelectedProfileId(profileId);
    setRedeemedPoints(0);
    setRedeemingItem(null);
    setMessage("");
  };

  const handleScanCode = () => {
    const profile = findRewardProfileByCode(scannedCode);

    if (!profile) {
      setMessage("QR code not found. Ask the camp organizer to check the donor reward code.");
      toast.error("QR code not found.");
      return;
    }

    setRewardProfiles((current) => {
      if (current.some((item) => item.rewardCode === profile.rewardCode)) {
        return current;
      }

      return [profile, ...current];
    });
    selectProfile(profile.id);
    setScannedCode("");
    toast.success(`${profile.name}'s points loaded from QR.`);
  };

  const handleRedeemClick = (item: (typeof swagItems)[number]) => {
    setMessage("");

    if (!selectedProfile) {
      setRedeemingItem(null);
      setMessage("Select a donor QR before redeeming rewards.");
      toast.error("Select a donor QR first.");
      return;
    }

    if (pointBalance < item.points) {
      setRedeemingItem(null);
      setMessage(
        `Insufficient points. ${selectedProfile.name} has ${pointBalance} points and needs ${item.points} points to redeem ${item.shortName}.`,
      );
      toast.error(`Insufficient points for ${item.shortName}.`);
      return;
    }

    setRedeemingItem(item);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!redeemingItem) {
      return;
    }

    if (phone.length !== 10) {
      toast.error("Enter a valid 10 digit phone number.");
      return;
    }

    if (alternatePhone && alternatePhone.length !== 10) {
      toast.error("Enter a valid 10 digit alternate phone number.");
      return;
    }

    if (!address.trim()) {
      toast.error("Please enter your delivery address.");
      return;
    }

    const remainingPoints = pointBalance - redeemingItem.points;

    setRedeemedPoints((current) => current + redeemingItem.points);
    setMessage(
      `Redeemed ${redeemingItem.shortName}. ${remainingPoints} points remaining. You will get the reward in a week.`,
    );
    toast.success(`You will get the ${redeemingItem.shortName} in a week.`);
    setRedeemingItem(null);
    setPhone("");
    setAlternatePhone("");
    setAddress("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-red-50/40">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
        <section className="mx-auto max-w-3xl rounded-lg border border-red-100 bg-white p-4 shadow-[var(--shadow-elegant)]">
          <div className="rounded-lg bg-slate-950 p-5 text-white shadow-[var(--shadow-glow)]">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Rewards club
            </div>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-white">
              Collect points, scan the HemoHelp QR code after donation, and redeem premium donor
              rewards in the camp rewards section.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto]">
              <div>
                <Label htmlFor="donor-reward-code" className="mb-2 block text-white">
                  Scan or enter donor QR code
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="donor-reward-code"
                    value={scannedCode}
                    onChange={(event) => setScannedCode(event.target.value)}
                    placeholder={rewardCode || "HH-D1-2345"}
                    className="border-white/20 bg-white text-slate-950"
                  />
                  <Button type="button" onClick={handleScanCode} className="bg-primary">
                    Load
                  </Button>
                </div>
                <div className="mt-3">
                  <Label htmlFor="donor-select" className="mb-2 block text-white">
                    Demo donor
                  </Label>
                  <select
                    id="donor-select"
                    value={selectedProfile?.id ?? ""}
                    onChange={(event) => selectProfile(event.target.value)}
                    className="h-9 w-full rounded-md border border-white/20 bg-white px-3 text-sm text-slate-950 shadow-sm"
                  >
                    {rewardProfiles.map((profile) => (
                      <option key={profile.rewardCode} value={profile.id}>
                        {profile.name} - {profile.points} pts
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedProfile ? (
                <DonorQrCard
                  code={rewardCode}
                  points={pointBalance}
                  label={`${selectedProfile.name}'s points`}
                  className="md:w-72"
                />
              ) : null}
            </div>
          </div>

          {message ? (
            <div className="mt-5 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm font-semibold text-primary">
              {message}
            </div>
          ) : null}

          {redeemingItem ? (
            <form
              onSubmit={handleSubmit}
              className="mt-5 rounded-lg border border-red-100 bg-red-50/60 p-4"
            >
              <div className="text-sm font-semibold text-foreground">
                Redeem {redeemingItem.shortName}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="redeem-phone" className="mb-2 block">
                    Phone number
                  </Label>
                  <Input
                    id="redeem-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="9876543210"
                    maxLength={10}
                  />
                </div>
                <div>
                  <Label htmlFor="redeem-alternate-phone" className="mb-2 block">
                    Alternate number
                  </Label>
                  <Input
                    id="redeem-alternate-phone"
                    type="tel"
                    value={alternatePhone}
                    onChange={(event) =>
                      setAlternatePhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="Optional"
                    maxLength={10}
                  />
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="redeem-address" className="mb-2 block">
                  Address
                </Label>
                <Input
                  id="redeem-address"
                  required
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="House no, street, area"
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button type="submit">Redeem {redeemingItem.shortName}</Button>
                <Button type="button" variant="outline" onClick={() => setRedeemingItem(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : null}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {swagItems.map((item) => (
              <div
                key={item.name}
                className="relative min-h-36 overflow-hidden rounded-lg border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]"
              >
                <div className={`absolute -right-7 -top-7 h-24 w-24 rounded-full ${item.glow}`} />
                <Badge className="absolute right-3 top-3 z-10 bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground border-0">
                  {item.points} pts
                </Badge>

                <div className="relative flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${item.color} text-white shadow-sm`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 pr-12">
                    <h2 className="text-base font-bold leading-tight text-foreground">
                      {item.shortName}
                    </h2>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {item.type}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      className="mt-4"
                      onClick={() => handleRedeemClick(item)}
                    >
                      Redeem {item.shortName}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <div className="text-sm font-semibold text-primary">How donors earn</div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              After each verified camp donation, HemoHelp adds 4 points. Emergency donation
              responders receive 10 points so urgent lifesavers unlock rewards faster.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
