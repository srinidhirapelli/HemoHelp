import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CampDateCalendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { camps, type Camp } from "@/lib/mock-data";
import { DonorQrCard } from "@/components/DonorQrCard";
import {
  buildCampRegistrationCode,
  creditRewardProfileByCode,
  normalizeRewardCode,
  REGULAR_DONATION_POINTS,
  saveRewardProfile,
} from "@/lib/rewards";
import {
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ScanLine,
  Smartphone,
  Square,
  Users,
} from "lucide-react";
import { MapView } from "@/components/MapView";
import { toast } from "sonner";
import { useEffect, useMemo, useRef, useState } from "react";
import { indianMobileDigits, isValidIndianMobile } from "@/lib/phone";

type BarcodeDetectorResult = { rawValue?: string };
type BarcodeDetectorLike = {
  detect(source: HTMLVideoElement): Promise<BarcodeDetectorResult[]>;
};

declare global {
  interface Window {
    BarcodeDetector?: new (options: { formats: string[] }) => BarcodeDetectorLike;
  }
}

export const Route = createFileRoute("/camps")({
  head: () => ({
    meta: [
      { title: "Donation Camps - HemoHelp" },
      {
        name: "description",
        content: "Discover upcoming blood donation camps near you and register in one tap.",
      },
    ],
  }),
  component: CampsPage,
});

const defaultCamp: Omit<Camp, "id" | "lat" | "lng" | "registered"> = {
  title: "",
  organizer: "",
  ownerName: "",
  ownerPhone: "",
  purpose: "",
  reward: "Verified donor registration",
  date: "",
  time: "",
  address: "",
  city: "Nellore",
  capacity: 100,
};

interface CampRegistration {
  id: string;
  campId: string;
  name: string;
  phone: string;
  address: string;
  age: number;
  weight: number;
  healthConcerns: string;
  rewardCode: string;
  points: number;
}

const defaultRegistration = {
  name: "",
  phone: "",
  address: "",
  age: "",
  weight: "",
  healthConcerns: "",
};

type VerificationMethod = "mobile" | "email";

function localDateFromIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function todayIsoDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isoDateFromToday(days: number) {
  const date = localDateFromIso(todayIsoDate());
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isoDateFromLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function campDateStatus(date: string) {
  const campDate = localDateFromIso(date);
  const today = localDateFromIso(todayIsoDate());
  const difference = Math.round((campDate.getTime() - today.getTime()) / 86_400_000);

  if (difference < 0) return { isPast: true, label: difference === -1 ? "Yesterday — completed" : "Completed" };
  if (difference === 0) return { isPast: false, label: "Today" };
  if (difference === 1) return { isPast: false, label: "Tomorrow" };
  return { isPast: false, label: `In ${difference} days` };
}

function isPastDate(date: string) {
  return Boolean(date) && localDateFromIso(date).getTime() < localDateFromIso(todayIsoDate()).getTime();
}

function CampsPage() {
  const [createdCamps, setCreatedCamps] = useState<Camp[]>([]);
  const [form, setForm] = useState(() => ({ ...defaultCamp, date: todayIsoDate() }));
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedCampId, setSelectedCampId] = useState(camps[0]?.id ?? "");
  const [registrationForm, setRegistrationForm] = useState(defaultRegistration);
  const [registrations, setRegistrations] = useState<Record<string, CampRegistration[]>>({});
  const [authPhone, setAuthPhone] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authOtp, setAuthOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<VerificationMethod>("mobile");
  const [scannerCode, setScannerCode] = useState("");
  const [scannerMessage, setScannerMessage] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [scanLog, setScanLog] = useState<
    { id: string; name: string; rewardCode: string; points: number }[]
  >([]);
  const registrationCardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const allCamps = useMemo(
    () => [...createdCamps, ...camps].sort((a, b) => localDateFromIso(a.date).getTime() - localDateFromIso(b.date).getTime()),
    [createdCamps],
  );

  function resetVerification(method: VerificationMethod) {
    setVerificationMethod(method);
    setAuthOtp("");
    setOtpSent(false);
    setIsVerified(false);
  }

  function sendVerificationCode() {
    if (verificationMethod === "mobile") {
      const digits = indianMobileDigits(authPhone);
      if (!isValidIndianMobile(digits)) {
        toast.error("Enter an Indian mobile number starting with 6, 7, 8, or 9.");
        return;
      }

      setAuthPhone(digits);
      setOtpSent(true);
      setAuthOtp("");
      toast.success(`OTP sent to +91 ${digits.slice(0, 3)}-${digits.slice(3)}`);
      return;
    }

    const email = authEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid email address.");
      return;
    }

    setAuthEmail(email);
    setOtpSent(true);
    setAuthOtp("");
    toast.success(`Verification code sent to ${email}`);
  }

  function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const code = authOtp.replace(/\D/g, "");

    if (code.length !== 4) {
      toast.error("Enter the 4 digit verification code.");
      return;
    }

    setIsVerified(true);
    toast.success(
      `${verificationMethod === "mobile" ? "Mobile" : "Email"} verification completed.`,
      {
        description: "You can now register donors and create camps.",
      },
    );
  }

  const selectedCamp = allCamps.find((camp) => camp.id === selectedCampId) ?? allCamps[0];
  const selectedRegistrations = selectedCamp ? (registrations[selectedCamp.id] ?? []) : [];
  const canVerifyOtp = authOtp.replace(/\D/g, "").length === 4;

  useEffect(() => {
    return () => stopCameraScanner();
  }, []);

  function updateForm<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateCampDate(value: string) {
    if (isPastDate(value)) {
      toast.error("Past dates are not allowed", {
        description: "Please select today or a future date for this camp.",
      });
      setForm((current) => ({ ...current, date: "" }));
      return;
    }
    updateForm("date", value);
  }

  function updateRegistration<K extends keyof typeof registrationForm>(
    key: K,
    value: (typeof registrationForm)[K],
  ) {
    setRegistrationForm((current) => ({ ...current, [key]: value }));
  }

  function submitCamp(e: React.FormEvent) {
    e.preventDefault();

    if (!isVerified) {
      toast.error("Verify your email or mobile number before creating a camp.");
      return;
    }

    if (isPastDate(form.date)) {
      toast.error("Camp date cannot be in the past.", {
        description: "Choose today or a future date to publish a new camp.",
      });
      return;
    }

    const ownerPhoneDigits = indianMobileDigits(form.ownerPhone);
    if (!isValidIndianMobile(ownerPhoneDigits)) {
      toast.error("Enter an owner mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    const camp: Camp = {
      ...form,
      ownerPhone: ownerPhoneDigits,
      id: `new-${Date.now()}`,
      registered: 0,
      lat: 14.4426,
      lng: 79.9865,
      capacity: Number(form.capacity),
    };

    setCreatedCamps((current) => [camp, ...current]);
    setSelectedCampId(camp.id);
    setForm({ ...defaultCamp, date: todayIsoDate() });
    toast.success("Camp created", {
      description: `${camp.title} is now listed for ${camp.city}.`,
    });
  }

  function openRegistration(campId: string) {
    const camp = allCamps.find((item) => item.id === campId);
    if (camp && campDateStatus(camp.date).isPast) {
      toast.error("Registration is closed", { description: "This camp has already been completed." });
      return;
    }
    if (camp && camp.registered + (registrations[camp.id] ?? []).length >= camp.capacity) {
      toast.error("This camp is full.");
      return;
    }
    setSelectedCampId(campId);
    window.setTimeout(() => {
      registrationCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
    toast.info("Registration form opened", {
      description: "Enter donor age, weight, and health details to save the registration.",
    });
  }

  function submitRegistration(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedCamp) return;
    if (campDateStatus(selectedCamp.date).isPast) {
      toast.error("Registration is closed", { description: "This camp has already been completed." });
      return;
    }
    if (selectedCamp.registered + selectedRegistrations.length >= selectedCamp.capacity) {
      toast.error("This camp is full.");
      return;
    }
    if (!isVerified) {
      toast.error("Verify your email or mobile number before registering donors.");
      return;
    }

    const age = Number(registrationForm.age);
    const weight = Number(registrationForm.weight);
    const phoneDigits = indianMobileDigits(registrationForm.phone);
    const address = registrationForm.address.trim();

    if (!address) {
      toast.error("Please enter your address.");
      return;
    }

    if (!isValidIndianMobile(phoneDigits)) {
      toast.error("Enter an Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    if (!Number.isFinite(age) || age < 18 || age > 65) {
      toast.error("Age check failed", {
        description: "Donors must be between 18 and 65 years old.",
      });
      return;
    }

    if (!Number.isFinite(weight) || weight <= 50) {
      toast.error("Weight check failed", {
        description: "Donors must weigh more than 50 kg.",
      });
      return;
    }

    const registration: CampRegistration = {
      id: `reg-${Date.now()}`,
      campId: selectedCamp.id,
      name: registrationForm.name,
      phone: phoneDigits,
      address,
      age,
      weight,
      healthConcerns: registrationForm.healthConcerns.trim() || "None shared",
      rewardCode: buildCampRegistrationCode(selectedCamp.id, phoneDigits),
      points: 0,
    };

    saveRewardProfile({
      id: registration.id,
      name: registration.name,
      phone: registration.phone,
      rewardCode: registration.rewardCode,
      donations: 1,
      points: 0,
    });

    setRegistrations((current) => ({
      ...current,
      [selectedCamp.id]: [...(current[selectedCamp.id] ?? []), registration],
    }));
    setRegistrationForm(defaultRegistration);
    toast.success("Registration saved", {
      description: `${registration.name} is registered. Scan their QR at check-in to add points.`,
    });
  }

  function awardScannedCode(rawCode: string) {
    if (!selectedCamp) return;

    const normalizedCode = normalizeRewardCode(rawCode);
    if (!normalizedCode) {
      setScannerMessage("Enter a valid QR code first.");
      toast.error("QR code cannot be empty.");
      return;
    }

    const existingScan = scanLog.some((item) => normalizeRewardCode(item.rewardCode) === normalizedCode);
    if (existingScan) {
      toast.info("This QR was already checked in during this session.");
      return;
    }

    const profile = creditRewardProfileByCode(normalizedCode, REGULAR_DONATION_POINTS);
    if (!profile) {
      setScannerMessage(
        `Could not verify “${rawCode.trim()}”. Use a valid donor QR such as HH-C1000-1234.`,
      );
      toast.error("QR code not found.");
      return;
    }

    setRegistrations((current) => ({
      ...current,
      [selectedCamp.id]: (current[selectedCamp.id] ?? []).map((person) =>
        person.rewardCode === rewardCode
          ? { ...person, points: person.points + REGULAR_DONATION_POINTS }
          : person,
      ),
    }));

    setScanLog((current) => [
      {
        id: `${rewardCode}-${Date.now()}`,
        name: profile.name,
        rewardCode,
        points: REGULAR_DONATION_POINTS,
      },
      ...current,
    ]);
    setScannerCode("");
    setScannerMessage(`${profile.name} checked in. ${REGULAR_DONATION_POINTS} points added.`);
    toast.success("Donation verified", {
      description: `${profile.name} earned ${REGULAR_DONATION_POINTS} points.`,
    });
  }

  async function startCameraScanner() {
    if (!isVerified) {
      toast.error("Verify your email or mobile number before scanning donors.");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setScannerMessage("Camera scanning is not supported here. Enter the QR code manually.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraActive(true);
      setScannerMessage(
        window.BarcodeDetector
          ? "Camera ready. Hold the donor QR inside the frame."
          : "Camera ready, but this browser does not support QR detection. Use manual entry.",
      );

      if (window.BarcodeDetector && videoRef.current) {
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        scanTimerRef.current = window.setInterval(async () => {
          if (!videoRef.current) return;
          const codes = await detector.detect(videoRef.current);
          const scannedValue = codes[0]?.rawValue;

          if (scannedValue) {
            awardScannedCode(scannedValue);
            stopCameraScanner();
          }
        }, 900);
      }
    } catch {
      setScannerMessage("Camera permission was blocked. Enter the QR code manually.");
      toast.error("Camera permission blocked.");
    }
  }

  function stopCameraScanner() {
    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="text-sm font-semibold text-primary uppercase tracking-wider">
              Drives
            </div>
            <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">
              Nellore Blood Camps
            </h1>
            <p className="mt-3 text-muted-foreground max-w-xl">
              Start a verified HemoHelp camp, explain why it is needed, and help donors register for
              upcoming lifesaving drives.
            </p>
          </div>
          <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <div className="flex items-center gap-2 font-bold text-primary">
              <Droplet className="h-5 w-5" fill="currentColor" />
              HemoHelp
            </div>
            <p className="mt-1 text-xs text-muted-foreground max-w-64">
              HemoHelp verifies each camp owner before publishing new donation drives.
            </p>
          </div>
        </div>

        <section className="mt-8">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Email or mobile verification</h2>
                <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                  Only verified HemoHelp users can fill donor registrations and create camps. Verify
                  with either a 10 digit mobile number or an email address to continue.
                </p>
              </div>
              <Badge className="bg-primary text-primary-foreground border-0">
                Any one required
              </Badge>
            </div>

            <form onSubmit={verifyOtp} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
                <Button
                  type="button"
                  variant={verificationMethod === "mobile" ? "default" : "ghost"}
                  onClick={() => resetVerification("mobile")}
                  className="h-10 gap-2"
                  disabled={isVerified && verificationMethod === "mobile"}
                >
                  <Smartphone className="h-4 w-4" />
                  Mobile
                </Button>
                <Button
                  type="button"
                  variant={verificationMethod === "email" ? "default" : "ghost"}
                  onClick={() => resetVerification("email")}
                  className="h-10 gap-2"
                  disabled={isVerified && verificationMethod === "email"}
                >
                  <Mail className="h-4 w-4" />
                  Email
                </Button>
              </div>

              {verificationMethod === "mobile" ? (
                <div>
                  <Label htmlFor="authPhone" className="mb-2 block">
                    Mobile number
                  </Label>
                  <Input
                    id="authPhone"
                    type="tel"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(indianMobileDigits(e.target.value))}
                    placeholder="9876543210"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    disabled={isVerified}
                    required
                  />
                </div>
              ) : (
                <div>
                  <Label htmlFor="authEmail" className="mb-2 block">
                    Email address
                  </Label>
                  <Input
                    id="authEmail"
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="donor@example.com"
                    disabled={isVerified}
                    required
                  />
                </div>
              )}

              <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted-foreground">
                {verificationMethod === "mobile"
                  ? "Use mobile OTP verification for fast camp access."
                  : "Use email verification if mobile OTP is not convenient."}
              </div>

              {otpSent && !isVerified ? (
                <div>
                  <Label htmlFor="authOtp" className="mb-2 block">
                    Enter verification code
                  </Label>
                  <Input
                    id="authOtp"
                    type="text"
                    value={authOtp}
                    onChange={(e) => setAuthOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="1234"
                    maxLength={4}
                    required
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                {!isVerified && (
                  <Button
                    type="button"
                    onClick={sendVerificationCode}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Send code
                  </Button>
                )}
                {!isVerified && otpSent && (
                  <Button
                    type="submit"
                    disabled={!canVerifyOtp}
                    className="bg-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Verify code
                  </Button>
                )}
                {isVerified && (
                  <Badge className="bg-emerald-500 text-white border-0">Verified</Badge>
                )}
              </div>
            </form>
          </Card>
        </section>

        <div className="mt-8 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {allCamps.map((c, i) => {
              const liveRegistrations = registrations[c.id] ?? [];
              const totalRegistered = c.registered + liveRegistrations.length;
              const pct = Math.round((totalRegistered / c.capacity) * 100);
              const dateStatus = campDateStatus(c.date);
              const isFull = totalRegistered >= c.capacity;
              return (
                <Card
                  key={c.id}
                  className={`p-6 hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 transition-all animate-float-up ${
                    selectedCampId === c.id ? "border-primary shadow-[var(--shadow-glow)]" : ""
                  }`}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <Badge className="bg-accent text-accent-foreground border-0 hover:bg-accent">
                        {c.organizer}
                      </Badge>
                      <Badge
                        className={`ml-2 border-0 ${
                          dateStatus.isPast
                            ? "bg-muted text-muted-foreground hover:bg-muted"
                            : "bg-success/15 text-success hover:bg-success/15"
                        }`}
                      >
                        {dateStatus.label}
                      </Badge>
                      <h3 className="mt-2 text-xl font-bold">{c.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{c.purpose}</p>
                      <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {localDateFromIso(c.date).toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "numeric",
                            month: "long",
                          })}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {c.time}
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-2">
                          <MapPin className="h-4 w-4" />
                          {c.address}, {c.city}
                        </div>
                        <div className="flex items-center gap-2">
                          <HeartHandshake className="h-4 w-4" />
                          {c.ownerName}
                        </div>
                        <a
                          href={`tel:${c.ownerPhone.replace(/\s/g, "")}`}
                          className="flex items-center gap-2 hover:text-primary"
                        >
                          <Phone className="h-4 w-4" />
                          Contact owner
                        </a>
                      </div>
                    </div>
                    <div className="sm:w-44 space-y-2">
                      <Button
                        onClick={() => openRegistration(c.id)}
                        disabled={dateStatus.isPast || isFull}
                        className="w-full bg-primary hover:bg-primary/90"
                      >
                        {dateStatus.isPast ? "Completed" : isFull ? "Camp full" : selectedCampId === c.id ? "Form open" : "Register"}
                      </Button>
                    </div>
                  </div>
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        {totalRegistered} / {c.capacity} registered
                      </span>
                      <span className="font-semibold text-foreground">{pct}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[image:var(--gradient-primary)] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  {liveRegistrations.length > 0 && (
                    <div className="mt-5 rounded-lg border border-border bg-surface p-3">
                      <div className="text-xs font-semibold uppercase text-muted-foreground">
                        New registrations
                      </div>
                      <div className="mt-2 grid sm:grid-cols-2 gap-2">
                        {liveRegistrations.map((person) => (
                          <div
                            key={person.id}
                            className="rounded-md bg-background px-3 py-2 text-sm"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-medium">{person.name}</div>
                              <Badge className="bg-primary/10 text-primary border-0">
                                {person.points} pts
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {person.age} yrs, {person.weight} kg
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                              {person.rewardCode}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
          <div className="lg:col-span-1 space-y-6">
            {selectedCamp && (
              <Card className="p-5 border-primary/30">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-lg">QR check-in</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedCamp.title}</p>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-0">+4 pts</Badge>
                </div>

                <div className="relative mt-4 overflow-hidden rounded-lg border border-border bg-slate-950">
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="aspect-video w-full bg-slate-950 object-cover"
                  />
                  {!cameraActive ? (
                    <div className="absolute inset-0 flex items-center justify-center text-sm text-white/70">
                      <ScanLine className="mr-2 h-4 w-4" />
                      Camera preview
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={startCameraScanner}
                    disabled={!isVerified || cameraActive}
                  >
                    <Camera className="h-4 w-4" />
                    Start scan
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={stopCameraScanner}
                    disabled={!cameraActive}
                  >
                    <Square className="h-4 w-4" />
                    Stop
                  </Button>
                </div>

                <div className="mt-4">
                  <Label htmlFor="manualQrCode" className="mb-2 block">
                    Manual QR code
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="manualQrCode"
                      value={scannerCode}
                      onChange={(event) => setScannerCode(event.target.value)}
                      placeholder="HH-C1000-1234"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => awardScannedCode(scannerCode)}
                      disabled={!isVerified || !scannerCode.trim()}
                    >
                      Verify
                    </Button>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Enter the exact donor QR code from the badge, for example <span className="font-mono">HH-C1000-1234</span>.
                  </p>
                </div>

                {scannerMessage ? (
                  <div className="mt-4 rounded-lg bg-primary/5 p-3 text-sm font-medium text-primary">
                    {scannerMessage}
                  </div>
                ) : null}

                <div className="mt-5 border-t border-border pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">Verified check-ins</span>
                    <span className="text-muted-foreground">{scanLog.length}</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {scanLog.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Scanned donors will appear here after check-in.
                      </p>
                    ) : (
                      scanLog.map((scan) => (
                        <div key={scan.id} className="rounded-lg bg-surface p-3 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-medium">{scan.name}</div>
                            <Badge className="bg-success/15 text-success border-0">
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />+{scan.points} pts
                            </Badge>
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                            {scan.rewardCode}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </Card>
            )}

            {selectedCamp && (
              <Card ref={registrationCardRef} className="p-5 border-primary/30 scroll-mt-24">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-lg">Register donor</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedCamp.title}</p>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-0 hover:bg-primary/10">
                    {selectedCamp.registered + selectedRegistrations.length} joined
                  </Badge>
                </div>
                <form onSubmit={submitRegistration} className="mt-4 space-y-4">
                  <div>
                    <Label htmlFor="donorName" className="mb-2 block">
                      Full name
                    </Label>
                    <Input
                      id="donorName"
                      value={registrationForm.name}
                      onChange={(e) => updateRegistration("name", e.target.value)}
                      placeholder="Donor name"
                      required
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={form.date === todayIsoDate() ? "default" : "outline"}
                        onClick={() => updateCampDate(todayIsoDate())}
                      >
                        Today
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={form.date === isoDateFromToday(1) ? "default" : "outline"}
                        onClick={() => updateCampDate(isoDateFromToday(1))}
                      >
                        Tomorrow
                      </Button>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Choose today or a future date. Previous dates cannot be used for new camps.
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="donorPhone" className="mb-2 block">
                      Phone number
                    </Label>
                    <Input
                      id="donorPhone"
                      type="tel"
                      value={registrationForm.phone}
                      onChange={(e) =>
                        updateRegistration("phone", indianMobileDigits(e.target.value))
                      }
                      placeholder="9876543210"
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="donorAddress" className="mb-2 block">
                      Address
                    </Label>
                    <Input
                      id="donorAddress"
                      value={registrationForm.address}
                      onChange={(e) => updateRegistration("address", e.target.value)}
                      placeholder="House no, street, area"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="donorAge" className="mb-2 block">
                        Age
                      </Label>
                      <Input
                        id="donorAge"
                        type="number"
                        min={18}
                        max={65}
                        value={registrationForm.age}
                        onChange={(e) => updateRegistration("age", e.target.value)}
                        placeholder="18 - 65"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="donorWeight" className="mb-2 block">
                        Weight kg
                      </Label>
                      <Input
                        id="donorWeight"
                        type="number"
                        min={50.1}
                        step={0.1}
                        value={registrationForm.weight}
                        onChange={(e) => updateRegistration("weight", e.target.value)}
                        placeholder="More than 50"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="healthConcerns" className="mb-2 block">
                      Health concerns
                    </Label>
                    <Textarea
                      id="healthConcerns"
                      value={registrationForm.healthConcerns}
                      onChange={(e) => updateRegistration("healthConcerns", e.target.value)}
                      placeholder="Mention fever, medication, recent surgery, allergies, or write none."
                      className="min-h-24"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={!isVerified}
                    className="w-full bg-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Save registration
                  </Button>
                  {!isVerified ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Verify your email or mobile number above before saving the donor registration.
                    </p>
                  ) : null}
                </form>

                <div className="mt-5 border-t border-border pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">People registered here</span>
                    <span className="text-muted-foreground">
                      {selectedRegistrations.length} new
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {selectedRegistrations.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        New donor registrations will appear here.
                      </p>
                    ) : (
                      selectedRegistrations.map((person) => (
                        <div key={person.id} className="rounded-lg bg-surface p-3 text-sm">
                          <div className="font-medium">{person.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {person.age} yrs, {person.weight} kg • {person.phone}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            Health: {person.healthConcerns}
                          </div>
                          <DonorQrCard
                            code={person.rewardCode}
                            points={person.points}
                            label="Organizer scan code"
                            className="mt-3"
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </Card>
            )}

            <Card className="p-5">
              <h2 className="font-semibold text-lg">Create a camp</h2>
              <form onSubmit={submitCamp} className="mt-4 space-y-4">
                <div>
                  <Label htmlFor="title" className="mb-2 block">
                    Camp name
                  </Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="Nellore Lifesaver Drive"
                    required
                  />
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="organizer" className="mb-2 block">
                      Organization
                    </Label>
                    <Input
                      id="organizer"
                      value={form.organizer}
                      onChange={(e) => updateForm("organizer", e.target.value)}
                      placeholder="HemoHelp Nellore"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="ownerName" className="mb-2 block">
                      Owner name
                    </Label>
                    <Input
                      id="ownerName"
                      value={form.ownerName}
                      onChange={(e) => updateForm("ownerName", e.target.value)}
                      placeholder="Camp coordinator"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="ownerPhone" className="mb-2 block">
                    Owner phone
                  </Label>
                  <Input
                    id="ownerPhone"
                    type="tel"
                    value={form.ownerPhone}
                    onChange={(e) =>
                      updateForm("ownerPhone", indianMobileDigits(e.target.value))
                    }
                    placeholder="9876543210"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="purpose" className="mb-2 block">
                    Why this camp is conducted
                  </Label>
                  <Textarea
                    id="purpose"
                    value={form.purpose}
                    onChange={(e) => updateForm("purpose", e.target.value)}
                    placeholder="Explain the hospital need, target blood groups, and local impact."
                    className="min-h-24"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date" className="mb-2 block">
                      Date
                    </Label>
                    <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          id="date"
                          type="button"
                          variant="outline"
                          className="w-full justify-start font-normal"
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {localDateFromIso(form.date).toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CampDateCalendar
                          mode="single"
                          selected={localDateFromIso(form.date)}
                          disabled={{ before: localDateFromIso(todayIsoDate()) }}
                          onSelect={(date) => {
                            if (!date) return;
                            updateCampDate(isoDateFromLocalDate(date));
                            setIsDatePickerOpen(false);
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <Label htmlFor="time" className="mb-2 block">
                      Time
                    </Label>
                    <Input
                      id="time"
                      value={form.time}
                      onChange={(e) => updateForm("time", e.target.value)}
                      placeholder="09:00 - 15:00"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address" className="mb-2 block">
                    Address
                  </Label>
                  <Input
                    id="address"
                    value={form.address}
                    onChange={(e) => updateForm("address", e.target.value)}
                    placeholder="Venue, Nellore"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city" className="mb-2 block">
                      City
                    </Label>
                    <Input
                      id="city"
                      value={form.city}
                      onChange={(e) => updateForm("city", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="capacity" className="mb-2 block">
                      Capacity
                    </Label>
                    <Input
                      id="capacity"
                      type="number"
                      min={20}
                      value={form.capacity}
                      onChange={(e) => updateForm("capacity", Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={!isVerified}
                  className="w-full bg-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create camp
                </Button>
              </form>
            </Card>

            <Card className="p-4 sticky top-20">
              <h3 className="font-semibold text-sm mb-3 px-2">Camp locations</h3>
              <MapView
                points={allCamps.map((c) => ({
                  id: c.id,
                  lat: c.lat,
                  lng: c.lng,
                  title: c.title,
                  subtitle: `${c.address}, ${c.city}`,
                  variant: "primary",
                }))}
                className="h-[420px] w-full overflow-hidden rounded-lg border border-border"
              />
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
