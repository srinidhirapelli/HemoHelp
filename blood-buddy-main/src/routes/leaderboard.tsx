import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { donors } from "@/lib/mock-data";
import { calculateDonorPoints, getDonationHistory, getDonorRewardCode } from "@/lib/rewards";
import { Award, Crown, Droplet, Medal, ShieldCheck, Trophy } from "lucide-react";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard - HemoHelp" },
      {
        name: "description",
        content: "Recognize top HemoHelp donors by points, donations, and emergency response.",
      },
    ],
  }),
  component: LeaderboardPage,
});

const rankedDonors = donors
  .map((donor) => {
    const history = getDonationHistory(donor);
    const emergencyCount = history.filter((item) => item.emergency).length;

    return {
      ...donor,
      rewardCode: getDonorRewardCode(donor),
      points: calculateDonorPoints(donor),
      emergencyCount,
    };
  })
  .sort((a, b) => b.points - a.points || b.donations - a.donations);

const cityLeaders = Object.values(
  rankedDonors.reduce<Record<string, (typeof rankedDonors)[number]>>((leaders, donor) => {
    const current = leaders[donor.city];
    if (!current || donor.points > current.points) {
      leaders[donor.city] = donor;
    }

    return leaders;
  }, {}),
);

function medalStyle(rank: number) {
  if (rank === 1) return "bg-amber-400 text-slate-950";
  if (rank === 2) return "bg-slate-300 text-slate-950";
  if (rank === 3) return "bg-orange-300 text-slate-950";
  return "bg-muted text-muted-foreground";
}

function LeaderboardPage() {
  const topThree = rankedDonors.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-red-50/40">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="text-sm font-semibold text-primary uppercase tracking-wider">
              Recognition
            </div>
            <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">
              Donor Leaderboard
            </h1>
            <p className="mt-3 text-muted-foreground max-w-xl">
              Celebrate donors by reward points, verified donations, emergency responses, and city
              impact.
            </p>
          </div>
          <Card className="p-4 lg:w-80">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{rankedDonors[0]?.points ?? 0}</div>
                <div className="text-xs text-muted-foreground">Top reward points</div>
              </div>
            </div>
          </Card>
        </div>

        <section className="mt-8 grid gap-5 lg:grid-cols-3">
          {topThree.map((donor, index) => (
            <Card
              key={donor.id}
              className="relative overflow-hidden p-6 shadow-[var(--shadow-elegant)]"
            >
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary/10" />
              <div
                className={`inline-flex h-11 w-11 items-center justify-center rounded-lg font-bold ${medalStyle(
                  index + 1,
                )}`}
              >
                {index + 1}
              </div>
              <Crown className="absolute right-5 top-5 h-6 w-6 text-primary" />
              <h2 className="mt-5 text-xl font-bold">{donor.name}</h2>
              <div className="mt-1 text-sm text-muted-foreground">
                {donor.bloodGroup} donor from {donor.city}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-surface p-3">
                  <div className="font-bold">{donor.points}</div>
                  <div className="text-[11px] text-muted-foreground">Points</div>
                </div>
                <div className="rounded-lg bg-surface p-3">
                  <div className="font-bold">{donor.donations}</div>
                  <div className="text-[11px] text-muted-foreground">Donations</div>
                </div>
                <div className="rounded-lg bg-surface p-3">
                  <div className="font-bold">{donor.emergencyCount}</div>
                  <div className="text-[11px] text-muted-foreground">Urgent</div>
                </div>
              </div>
            </Card>
          ))}
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Overall ranking</h2>
              <Badge className="bg-primary text-primary-foreground border-0">
                {rankedDonors.length} donors
              </Badge>
            </div>
            <div className="mt-5 space-y-3">
              {rankedDonors.map((donor, index) => (
                <div
                  key={donor.id}
                  className="grid gap-4 rounded-lg border border-border bg-background p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold ${medalStyle(
                      index + 1,
                    )}`}
                  >
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-semibold">{donor.name}</div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>{donor.city}</span>
                      <span>{donor.bloodGroup}</span>
                      <span className="font-mono">{donor.rewardCode}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <Badge className="bg-primary/10 text-primary border-0">
                      <Award className="mr-1 h-3.5 w-3.5" />
                      {donor.points} pts
                    </Badge>
                    <Badge variant="secondary" className="border-0">
                      <Droplet className="mr-1 h-3.5 w-3.5" />
                      {donor.donations}
                    </Badge>
                    <Badge className="bg-destructive/15 text-destructive border-0">
                      <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                      {donor.emergencyCount}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-xl font-semibold">City champions</h2>
            <div className="mt-5 space-y-3">
              {cityLeaders.map((donor) => (
                <div key={donor.city} className="rounded-lg bg-surface p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{donor.city}</div>
                      <div className="mt-1 text-sm text-muted-foreground">{donor.name}</div>
                    </div>
                    <Medal className="h-5 w-5 text-primary" />
                  </div>
                  <div className="mt-3 text-sm font-semibold text-primary">
                    {donor.points} points
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
