import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { bloodBanks, BLOOD_GROUPS } from "@/lib/mock-data";
import { Phone, MapPin } from "lucide-react";
import { MapView } from "@/components/MapView";

export const Route = createFileRoute("/banks")({
  head: () => ({
    meta: [
      { title: "Blood Banks — HemoHelp" },
      {
        name: "description",
        content: "Live inventory of blood banks near you, with contact details and locations.",
      },
    ],
  }),
  component: BanksPage,
});

function stockColor(n: number) {
  if (n === 0) return "bg-destructive/15 text-destructive";
  if (n < 5) return "bg-warning/20 text-warning-foreground";
  return "bg-success/15 text-success";
}

function BanksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div>
          <div className="text-sm font-semibold text-primary uppercase tracking-wider">
            Inventory
          </div>
          <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">Blood Banks</h1>
          <p className="mt-3 text-muted-foreground max-w-xl">
            Live availability across partner blood banks — updated as units come in and go out.
          </p>
        </div>

        <div className="mt-8 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {bloodBanks.map((b, i) => (
              <Card
                key={b.id}
                className="p-6 animate-float-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold">{b.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {b.city}
                      </span>
                      <a
                        href={`tel:${b.phone.replace(/\s/g, "")}`}
                        className="flex items-center gap-1.5 hover:text-primary"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {b.phone}
                      </a>
                    </div>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {BLOOD_GROUPS.map((g) => {
                    const n = b.inventory[g];
                    return (
                      <div key={g} className={`rounded-lg p-2.5 text-center ${stockColor(n)}`}>
                        <div className="text-[10px] font-semibold uppercase opacity-70">{g}</div>
                        <div className="text-lg font-bold leading-tight">{n}</div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-1">
            <Card className="p-4 sticky top-20">
              <h3 className="font-semibold text-sm mb-3 px-2">Bank locations</h3>
              <MapView
                points={bloodBanks.map((b) => ({
                  id: b.id,
                  lat: b.lat,
                  lng: b.lng,
                  title: b.name,
                  subtitle: b.city,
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
