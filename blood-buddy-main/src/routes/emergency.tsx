import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  BLOOD_GROUPS,
  COMPATIBLE_DONORS,
  bloodBanks,
  donors,
  distanceKm,
  isEligible,
  requests as initialRequests,
  type BloodGroup,
  type EmergencyRequest,
} from "@/lib/mock-data";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BellRing,
  Building2,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { indianMobileDigits, isValidIndianMobile } from "@/lib/phone";

const MATCHING_CENTER = { lat: 14.4426, lng: 79.9865 };
const DONATION_UNIT_LITERS = 0.45;
const REQUEST_STORAGE_KEY = "hemohelp-emergency-requests";

function normalizePhone(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

function getPriorityScore(
  urgency: "Normal" | "Critical",
  donationCount: number,
  donatedLiters: number,
) {
  return (urgency === "Critical" ? 1000 : 0) + (donationCount > 0 ? 500 : 0) + donatedLiters * 10;
}

function sortRequestQueue(queue: EmergencyRequest[]) {
  return [...queue].sort(
    (a, b) =>
      (b.priorityScore ?? (b.urgency === "Critical" ? 1000 : 0)) -
        (a.priorityScore ?? (a.urgency === "Critical" ? 1000 : 0)) ||
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export const Route = createFileRoute("/emergency")({
  head: () => ({
    meta: [
      { title: "Emergency Blood Request — HemoHelp" },
      {
        name: "description",
        content:
          "Raise an urgent blood request and get matched with nearby eligible donors instantly.",
      },
    ],
  }),
  component: EmergencyPage,
});

function EmergencyPage() {
  const [patientName, setPatientName] = useState("");
  const [requesterPhone, setRequesterPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [units, setUnits] = useState(2);
  const [urgency, setUrgency] = useState<"Normal" | "Critical">("Critical");
  const [hospital, setHospital] = useState("");
  const [city, setCity] = useState("Nellore");
  const [submitted, setSubmitted] = useState(false);
  const [priorityRequest, setPriorityRequest] = useState(false);
  const [requestQueue, setRequestQueue] = useState<EmergencyRequest[]>(initialRequests);
  const [alertChannel, setAlertChannel] = useState<"SMS" | "WhatsApp" | "Both">("Both");
  const [alertLog, setAlertLog] = useState<
    { id: string; donorName: string; channel: string; phone: string; status: string }[]
  >([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(REQUEST_STORAGE_KEY);
      if (saved) setRequestQueue(sortRequestQueue(JSON.parse(saved) as EmergencyRequest[]));
    } catch {
      window.localStorage.removeItem(REQUEST_STORAGE_KEY);
    }
  }, []);

  const registeredDonor = useMemo(() => {
    const phone = normalizePhone(requesterPhone);
    if (phone.length !== 10) return null;
    return donors.find((donor) => normalizePhone(donor.phone) === phone) ?? null;
  }, [requesterPhone]);

  const donatedLiters = registeredDonor
    ? Number((registeredDonor.donations * DONATION_UNIT_LITERS).toFixed(2))
    : 0;
  const priorityScore = getPriorityScore(
    urgency,
    priorityRequest ? (registeredDonor?.donations ?? 0) : 0,
    donatedLiters,
  );

  const matches = useMemo(() => {
    const compatible = COMPATIBLE_DONORS[bloodGroup];
    return donors
      .filter(
        (d) =>
          compatible.includes(d.bloodGroup) && d.available && isEligible(d.lastDonation).eligible,
      )
      .map((d) => ({ ...d, distance: distanceKm(MATCHING_CENTER, d) }))
      .sort((a, b) => a.distance - b.distance);
  }, [bloodGroup]);

  const bankAllocation = useMemo(() => {
    let remaining = units;
    const allocations: { bank: string; phone: string; group: BloodGroup; units: number }[] = [];
    const compatibleGroups = [
      bloodGroup,
      ...COMPATIBLE_DONORS[bloodGroup].filter((group) => group !== bloodGroup),
    ];

    for (const group of compatibleGroups) {
      for (const bank of bloodBanks.filter((item) => item.city === city)) {
        if (remaining <= 0) break;
        const allocated = Math.min(bank.inventory[group], remaining);
        if (allocated > 0) {
          allocations.push({ bank: bank.name, phone: bank.phone, group, units: allocated });
          remaining -= allocated;
        }
      }
    }

    return { allocations, matchedUnits: units - remaining, fulfilled: remaining === 0 };
  }, [bloodGroup, city, units]);

  function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!isValidIndianMobile(requesterPhone)) {
      toast.error("Enter an Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    setSubmitted(true);
    const nextRequest: EmergencyRequest = {
      id: `request-${Date.now()}`,
      patientName: patientName.trim() || "Patient",
      requesterPhone: `+91 ${requesterPhone}`,
      bloodGroup,
      units,
      urgency,
      hospital,
      city,
      createdAt: new Date().toISOString(),
      status: bankAllocation.fulfilled ? "Matched" : "Open",
      priority: priorityRequest,
      priorityScore,
      donatedLiters,
      matchedBank: bankAllocation.allocations[0]?.bank,
    };
    const nextQueue = sortRequestQueue([nextRequest, ...requestQueue]);
    setRequestQueue(nextQueue);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(REQUEST_STORAGE_KEY, JSON.stringify(nextQueue));
    }
    const notifyCount = priorityRequest ? 8 : 6;
    setAlertLog(
      matches.slice(0, notifyCount).map((donor) => ({
        id: `${donor.id}-${Date.now()}`,
        donorName: donor.name,
        channel: alertChannel,
        phone: donor.phone,
        status: "Sent",
      })),
    );
    toast.success(
      `${priorityRequest ? "Priority request sent" : "Request sent"} to ${matches.length} matched donors`,
      {
        description: `${alertChannel} alert • ${urgency} • ${units} unit${units > 1 ? "s" : ""} of ${bloodGroup} for ${hospital || "hospital"}${
          priorityRequest ? " • Priority access" : ""
        }`,
      },
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-destructive/15 text-destructive flex items-center justify-center">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Emergency Blood Request
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              We'll alert every compatible donor within minutes.
            </p>
          </div>
        </div>

        <div className="mt-8 grid lg:grid-cols-5 gap-6">
          {/* Form */}
          <Card className="lg:col-span-2 p-6">
            <h2 className="font-semibold text-lg mb-4">Request details</h2>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="patientName" className="mb-2 block">
                    Patient name
                  </Label>
                  <Input
                    id="patientName"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Patient name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="requesterPhone" className="mb-2 block">
                    Requester mobile number
                  </Label>
                  <div className="flex">
                    <span className="flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                      +91
                    </span>
                    <Input
                      id="requesterPhone"
                      type="tel"
                      inputMode="numeric"
                      value={requesterPhone}
                      onChange={(e) =>
                        setRequesterPhone(indianMobileDigits(e.target.value))
                      }
                      placeholder="9876543210"
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      className="rounded-l-none"
                      required
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Enter exactly 10 digits after +91.</p>
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Blood group needed</Label>
                <div className="grid grid-cols-4 gap-2">
                  {BLOOD_GROUPS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setBloodGroup(g)}
                      className={`py-2.5 rounded-lg text-sm font-bold border transition-all ${
                        bloodGroup === g
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border hover:border-primary/40"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="units" className="mb-2 block">
                    Units
                  </Label>
                  <Input
                    id="units"
                    type="number"
                    min={1}
                    max={10}
                    value={units}
                    onChange={(e) => setUnits(+e.target.value)}
                  />
                </div>
                <div>
                  <Label className="mb-2 block">Urgency</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Normal", "Critical"] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUrgency(u)}
                        className={`py-2 rounded-lg text-sm font-semibold border transition-all ${
                          urgency === u
                            ? u === "Critical"
                              ? "bg-destructive text-destructive-foreground border-destructive"
                              : "bg-warning text-warning-foreground border-warning"
                            : "bg-card border-border hover:border-primary/40"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="hospital" className="mb-2 block">
                  Hospital
                </Label>
                <Input
                  id="hospital"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  placeholder="e.g. ACSR Government General Hospital"
                  required
                />
              </div>
              <div>
                <Label htmlFor="city" className="mb-2 block">
                  City
                </Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>

              <div>
                <Label className="mb-2 block">Priority donor request</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(["No", "Yes"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setPriorityRequest(option === "Yes")}
                      className={`py-2 rounded-lg text-sm font-semibold border transition-all ${
                        (option === "Yes" ? priorityRequest : !priorityRequest)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border hover:border-primary/40"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                {priorityRequest && (
                  <p className="text-sm text-success mt-2">
                    Priority request active — your need is placed first and more donors will be
                    alerted.
                  </p>
                )}
              </div>

              <div>
                <Label className="mb-2 block">Alert channel</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Both", "SMS", "WhatsApp"] as const).map((channel) => (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => setAlertChannel(channel)}
                      className={`rounded-lg border py-2 text-sm font-semibold transition-all ${
                        alertChannel === channel
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      {channel}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full bg-primary hover:bg-primary/90">
                <Send className="h-4 w-4" /> Send {alertChannel} alert to {matches.length} donors
              </Button>

              {submitted && (
                <div className="flex items-center gap-2 text-sm text-success bg-success/10 rounded-lg p-3">
                  <CheckCircle2 className="h-4 w-4" /> Emergency alert broadcast successfully.
                </div>
              )}
            </form>
          </Card>

          {/* Matches */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">Matched donors near you</h2>
              <Badge variant="secondary" className="bg-accent text-accent-foreground border-0">
                {matches.length} matches
              </Badge>
            </div>
            {matches.map((d, i) => (
              <Card
                key={d.id}
                className="p-4 flex items-center gap-4 hover:border-primary/40 transition-all animate-float-up"
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                <div className="h-12 w-12 shrink-0 rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground font-bold flex items-center justify-center text-sm">
                  {d.bloodGroup}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">{d.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {d.city} • {d.distance} km
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {d.phone}
                    </span>
                  </div>
                </div>
                <Badge className="bg-success/15 text-success hover:bg-success/15 border-0">
                  Eligible
                </Badge>
              </Card>
            ))}

            <Card className="p-5 mt-6 bg-surface">
              <div className="mb-5 rounded-lg border border-primary/20 bg-background p-4">
                <div className="flex items-center gap-2 font-semibold">
                  <BellRing className="h-4 w-4 text-primary" />
                  SMS / WhatsApp alert log
                </div>
                <div className="mt-3 space-y-2">
                  {alertLog.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Send a request to see donor alert delivery status.
                    </p>
                  ) : (
                    alertLog.map((alert) => (
                      <div
                        key={alert.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface px-3 py-2 text-sm"
                      >
                        <div>
                          <div className="font-medium">{alert.donorName}</div>
                          <div className="text-xs text-muted-foreground">{alert.phone}</div>
                        </div>
                        <Badge className="bg-success/15 text-success border-0">
                          <MessageCircle className="mr-1 h-3.5 w-3.5" />
                          {alert.channel} {alert.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <h3 className="font-semibold mb-3 text-sm">Recent requests</h3>
              <div className="space-y-2">
                {requestQueue.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-sm py-1.5">
                    <div>
                      <span className="font-medium">{r.bloodGroup}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        • {r.units}u • {r.hospital}
                      </span>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`border-0 ${
                        r.status === "Open"
                          ? "bg-destructive/15 text-destructive"
                          : r.status === "Matched"
                            ? "bg-warning/20 text-warning-foreground"
                            : "bg-success/15 text-success"
                      }`}
                    >
                      {r.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
