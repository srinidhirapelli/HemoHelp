import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { donors, isEligible, BLOOD_GROUPS, type BloodGroup } from "@/lib/mock-data";
import { DonorQrCard } from "@/components/DonorQrCard";
import { calculateDonorPoints, getDonorRewardCode } from "@/lib/rewards";
import { useMemo, useState } from "react";
import { Phone, MapPin, Search, Droplet } from "lucide-react";

export const Route = createFileRoute("/donors")({
  head: () => ({
    meta: [
      { title: "Donors — HemoHelp" },
      {
        name: "description",
        content:
          "Browse registered donors by blood group and city. Filter by availability and eligibility.",
      },
    ],
  }),
  component: DonorsPage,
});

function DonorsPage() {
  const [group, setGroup] = useState<BloodGroup | "All">("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return donors.filter((d) => {
      const matchG = group === "All" || d.bloodGroup === group;
      const q = query.trim().toLowerCase();
      const matchQ = !q || d.name.toLowerCase().includes(q) || d.city.toLowerCase().includes(q);
      return matchG && matchQ;
    });
  }, [group, query]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="text-sm font-semibold text-primary uppercase tracking-wider">
              Community
            </div>
            <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">Our Donors</h1>
            <p className="mt-3 text-muted-foreground max-w-xl">
              Real people, ready to help. Filter by blood group or city to find a match.
            </p>
          </div>
          <div className="flex gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or city"
                className="pl-9"
              />
            </div>
          </div>
        </div>

        {/* Blood group filter */}
        <div className="mt-8 flex flex-wrap gap-2">
          {(["All", ...BLOOD_GROUPS] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g as BloodGroup | "All")}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                group === g
                  ? "bg-primary text-primary-foreground border-primary shadow-[var(--shadow-glow)]"
                  : "bg-card text-foreground border-border hover:border-primary/40"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((d, i) => {
            const elig = isEligible(d.lastDonation);
            const points = calculateDonorPoints(d);
            const rewardCode = getDonorRewardCode(d);
            return (
              <Card
                key={d.id}
                className="p-5 hover:shadow-[var(--shadow-elegant)] hover:-translate-y-1 transition-all animate-float-up"
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground font-bold flex items-center justify-center text-sm shadow-[var(--shadow-glow)]">
                      {d.bloodGroup}
                    </div>
                    <div>
                      <div className="font-semibold">{d.name}</div>
                      <div className="text-xs text-muted-foreground">Age {d.age}</div>
                    </div>
                  </div>
                  {d.available && elig.eligible ? (
                    <Badge className="bg-success/15 text-success hover:bg-success/15 border-0">
                      Available
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-muted text-muted-foreground border-0">
                      {!elig.eligible ? `${elig.daysLeft}d cooldown` : "Off-duty"}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    {d.city}
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5" />
                    {d.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <Droplet className="h-3.5 w-3.5" />
                    {d.donations} donations
                  </div>
                  <div className="font-semibold text-primary">{points} reward points</div>
                </div>

                <DonorQrCard code={rewardCode} points={points} className="mt-4" />

                <Button asChild size="sm" variant="outline" className="w-full mt-4">
                  <a href={`tel:${d.phone.replace(/\s/g, "")}`}>
                    <Phone className="h-4 w-4" />
                    Contact donor
                  </a>
                </Button>
              </Card>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            No donors match your filters yet. Try widening the search.
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
