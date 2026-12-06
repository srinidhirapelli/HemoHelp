import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { donors, requests, camps, bloodBanks, BLOOD_GROUPS } from "@/lib/mock-data";
import { Users, AlertTriangle, Calendar, Building2, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — HemoHelp" },
      {
        name: "description",
        content: "Monitor donors, requests, camps and inventory at a glance.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const totalDonors = donors.length;
  const openReqs = requests.filter((r) => r.status === "Open").length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingCamps = camps.filter((camp) => {
    const [year, month, day] = camp.date.split("-").map(Number);
    return new Date(year, month - 1, day) >= today;
  }).length;
  const banks = bloodBanks.length;

  // Aggregate inventory across banks
  const inventoryByGroup = BLOOD_GROUPS.map((g) => ({
    group: g,
    units: bloodBanks.reduce((sum, b) => sum + b.inventory[g], 0),
  }));
  const maxUnits = Math.max(...inventoryByGroup.map((i) => i.units));

  const stats = [
    {
      label: "Total Donors",
      value: totalDonors.toLocaleString(),
      icon: Users,
      trend: "+12% this month",
      color: "text-primary bg-accent",
    },
    {
      label: "Open Requests",
      value: openReqs,
      icon: AlertTriangle,
      trend: "Live",
      color: "text-destructive bg-destructive/10",
    },
    {
      label: "Upcoming Camps",
      value: upcomingCamps,
      icon: Calendar,
      trend: "Next in 14d",
      color: "text-warning-foreground bg-warning/20",
    },
    {
      label: "Partner Banks",
      value: banks,
      icon: Building2,
      trend: "3 cities",
      color: "text-success bg-success/10",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-sm font-semibold text-primary uppercase tracking-wider">Admin</div>
            <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">
              Operations Dashboard
            </h1>
            <p className="mt-3 text-muted-foreground">Live overview of the HemoHelp network.</p>
          </div>
          <Badge className="bg-success/15 text-success border-0 hover:bg-success/15">
            <TrendingUp className="h-3 w-3 mr-1" /> All systems normal
          </Badge>
        </div>

        {/* Stats */}
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, i) => (
            <Card
              key={s.label}
              className="p-5 animate-float-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex items-start justify-between">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <span className="text-xs text-muted-foreground">{s.trend}</span>
              </div>
              <div className="mt-4 text-3xl font-bold tracking-tight">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </Card>
          ))}
        </div>

        <div className="mt-8 space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg">Network inventory by blood group</h3>
              <p className="text-sm text-muted-foreground">Aggregated across all partner banks</p>
              <div className="mt-6 space-y-3">
                {inventoryByGroup.map((i) => (
                  <div key={i.group} className="flex items-center gap-4">
                    <div className="w-12 text-sm font-bold">{i.group}</div>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[image:var(--gradient-primary)] rounded-full transition-all"
                        style={{ width: `${(i.units / maxUnits) * 100}%` }}
                      />
                    </div>
                    <div className="w-16 text-right text-sm font-semibold">{i.units} u</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-lg">Recent activity</h3>
              <div className="mt-4 space-y-4">
                {requests.map((r) => (
                  <div key={r.id} className="flex items-start gap-3">
                    <div
                      className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ${
                        r.urgency === "Critical"
                          ? "bg-destructive/15 text-destructive"
                          : "bg-warning/20 text-warning-foreground"
                      }`}
                    >
                      {r.bloodGroup}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{r.patientName}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.units}u • {r.hospital}, {r.city}
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`border-0 text-[10px] ${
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
      </main>
      <Footer />
    </div>
  );
}
