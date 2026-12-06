import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { donors, isEligible } from "@/lib/mock-data";
import { DonorQrCard } from "@/components/DonorQrCard";
import { calculateDonorPoints, getDonationHistory, getDonorRewardCode } from "@/lib/rewards";
import { Award, CalendarDays, Download, FileCheck2, Printer, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Donation History - HemoHelp" },
      {
        name: "description",
        content: "View donor donation history, reward points, cooldowns, and certificates.",
      },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [selectedDonorId, setSelectedDonorId] = useState(donors[0]?.id ?? "");
  const [certificateId, setCertificateId] = useState("");

  const selectedDonor = donors.find((donor) => donor.id === selectedDonorId) ?? donors[0];
  const history = useMemo(
    () => (selectedDonor ? getDonationHistory(selectedDonor) : []),
    [selectedDonor],
  );
  const selectedCertificate = history.find((item) => item.id === certificateId) ?? history[0];
  const eligibility = selectedDonor ? isEligible(selectedDonor.lastDonation) : null;

  function handleCertificate(action: "download" | "print") {
    toast.success(action === "download" ? "Certificate ready" : "Certificate opened for print", {
      description: selectedCertificate
        ? `${selectedCertificate.certificateId} for ${selectedCertificate.donorName}`
        : "Choose a donation to generate a certificate.",
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-red-50/40">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="text-sm font-semibold text-primary uppercase tracking-wider">
              Donor records
            </div>
            <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">Donation History</h1>
            <p className="mt-3 text-muted-foreground max-w-xl">
              Track verified donations, points earned, cooldown status, and certificates from one
              donor profile.
            </p>
          </div>
          <Card className="p-4 lg:w-80">
            <label htmlFor="historyDonor" className="text-sm font-semibold">
              Select donor
            </label>
            <select
              id="historyDonor"
              value={selectedDonor?.id ?? ""}
              onChange={(event) => {
                setSelectedDonorId(event.target.value);
                setCertificateId("");
              }}
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {donors.map((donor) => (
                <option key={donor.id} value={donor.id}>
                  {donor.name}
                </option>
              ))}
            </select>
          </Card>
        </div>

        {selectedDonor ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="space-y-5">
              <Card className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xl font-bold">{selectedDonor.name}</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {selectedDonor.bloodGroup} donor from {selectedDonor.city}
                    </div>
                  </div>
                  <Badge className="bg-primary text-primary-foreground border-0">
                    {calculateDonorPoints(selectedDonor)} pts
                  </Badge>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-surface p-3">
                    <div className="text-2xl font-bold">{selectedDonor.donations}</div>
                    <div className="text-xs text-muted-foreground">Total donations</div>
                  </div>
                  <div className="rounded-lg bg-surface p-3">
                    <div className="text-2xl font-bold">
                      {eligibility?.eligible ? "Ready" : `${eligibility?.daysLeft}d`}
                    </div>
                    <div className="text-xs text-muted-foreground">Cooldown status</div>
                  </div>
                </div>
              </Card>

              <DonorQrCard
                code={getDonorRewardCode(selectedDonor)}
                points={calculateDonorPoints(selectedDonor)}
                label="Donor reward QR"
              />
            </div>

            <Card className="p-5 lg:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Verified donations</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Each completed entry can generate a certificate.
                  </p>
                </div>
                <Badge variant="secondary" className="border-0 bg-accent text-accent-foreground">
                  {history.length} records
                </Badge>
              </div>

              <div className="mt-5 space-y-3">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCertificateId(item.id)}
                    className={`w-full rounded-lg border p-4 text-left transition-all hover:border-primary/50 ${
                      selectedCertificate?.id === item.id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-background"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold">{item.campName}</div>
                        <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {new Date(item.date).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                          <span>{item.units} unit donated</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-success/15 text-success border-0">
                          +{item.points} pts
                        </Badge>
                        {item.emergency ? (
                          <Badge className="bg-destructive/15 text-destructive border-0">
                            Emergency
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            {selectedCertificate ? (
              <Card className="p-6 lg:col-span-3">
                <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="rounded-lg border border-primary/30 bg-white p-6 text-slate-950">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                          HemoHelp Certificate
                        </div>
                        <h2 className="mt-3 text-3xl font-bold">Certificate of Donation</h2>
                      </div>
                      <Trophy className="h-10 w-10 text-primary" />
                    </div>
                    <p className="mt-6 text-sm text-slate-600">This certifies that</p>
                    <div className="mt-2 text-2xl font-bold">{selectedCertificate.donorName}</div>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600">
                      donated {selectedCertificate.units} unit of blood at{" "}
                      <span className="font-semibold text-slate-950">
                        {selectedCertificate.campName}
                      </span>{" "}
                      on{" "}
                      {new Date(selectedCertificate.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                      .
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Badge className="bg-primary text-primary-foreground border-0">
                        {selectedCertificate.certificateId}
                      </Badge>
                      <Badge className="bg-success/15 text-success border-0">
                        <FileCheck2 className="mr-1 h-3.5 w-3.5" />
                        Verified
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Button onClick={() => handleCertificate("download")}>
                      <Download className="h-4 w-4" />
                      Download certificate
                    </Button>
                    <Button variant="outline" onClick={() => handleCertificate("print")}>
                      <Printer className="h-4 w-4" />
                      Print certificate
                    </Button>
                    <div className="rounded-lg bg-primary/5 p-4 text-sm text-muted-foreground">
                      <Award className="mb-2 h-5 w-5 text-primary" />
                      Certificates are tied to verified donation records and unique certificate IDs.
                    </div>
                  </div>
                </div>
              </Card>
            ) : null}
          </div>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
