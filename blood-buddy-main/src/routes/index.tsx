import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import {
  Droplet,
  MapPin,
  Bell,
  Activity,
  Calendar,
  Heart,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import heroImg from "@/assets/hero-drop.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HemoHelp — Real-time Blood Donation & Emergency Coordination" },
      {
        name: "description",
        content:
          "Connect donors, patients, hospitals and camps in real time. Find blood, save lives, organize donation drives.",
      },
      { property: "og:title", content: "HemoHelp — Save Lives in Real Time" },
      {
        property: "og:description",
        content:
          "A centralized platform connecting donors, patients, blood banks and camp organizers.",
      },
    ],
  }),
  component: Index,
});

const stats = [
  { value: "12,400+", label: "Registered Donors" },
  { value: "3,210", label: "Lives Saved" },
  { value: "186", label: "Active Camps" },
  { value: "< 8 min", label: "Avg. Match Time" },
];

const features = [
  {
    icon: Bell,
    title: "Instant Emergency Alerts",
    desc: "Critical requests reach matched donors in seconds, not hours.",
  },
  {
    icon: MapPin,
    title: "Location-Aware Matching",
    desc: "Find the closest eligible donors, camps and blood banks on a live map.",
  },
  {
    icon: Calendar,
    title: "Camps & Drives",
    desc: "Discover, register and organize donation camps with ease.",
  },
  {
    icon: ShieldCheck,
    title: "Eligibility Tracking",
    desc: "Auto 90-day cooldown so donors stay safe and informed.",
  },
  {
    icon: Activity,
    title: "Live Inventory",
    desc: "Real-time blood bank stock by group, updated as it changes.",
  },
  {
    icon: Heart,
    title: "Donor Recognition",
    desc: "Badges, milestones and gentle reminders that keep heroes coming back.",
  },
];

function Index() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_color-mix(in_oklab,var(--color-primary)_18%,transparent),_transparent_60%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-float-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                Live — 7 active emergencies right now
              </div>
              <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05]">
                Every drop.
                <br />
                <span className="bg-[image:var(--gradient-primary)] bg-clip-text text-transparent">
                  A life saved.
                </span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
                HemoHelp connects donors, patients, hospitals and camps in real time — so when
                minutes matter, the right blood is just around the corner.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-primary hover:bg-primary/90 shadow-[var(--shadow-elegant)]"
                >
                  <Link to="/donor-signup">
                    <Droplet className="h-4 w-4" fill="currentColor" />
                    Become a donor
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/emergency">
                    Request blood now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6">
                {stats.map((s) => (
                  <div key={s.label}>
                    <div className="text-2xl font-bold text-foreground">{s.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-float-up" style={{ animationDelay: "0.15s" }}>
              <div className="relative aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 rounded-full bg-[image:var(--gradient-primary)] opacity-20 blur-3xl" />
                <img
                  src={heroImg}
                  alt="A life-saving blood drop"
                  className="relative z-10 h-full w-full object-cover rounded-3xl shadow-[var(--shadow-elegant)]"
                />
                {/* Floating cards */}
                <div className="absolute -left-6 top-12 z-20 bg-card border border-border rounded-xl p-3 shadow-[var(--shadow-card)] hidden sm:flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-success/10 text-success flex items-center justify-center font-bold">
                    O+
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Match found</div>
                    <div className="text-sm font-semibold">2.4 km away</div>
                  </div>
                </div>
                <div className="absolute -right-6 bottom-16 z-20 bg-card border border-border rounded-xl p-3 shadow-[var(--shadow-card)] hidden sm:flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bell className="h-5 w-5 text-primary pulse-dot" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Critical request</div>
                    <div className="text-sm font-semibold">B- at ACSR Government Hospital</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <div className="text-sm font-semibold text-primary uppercase tracking-wider">
            What we do
          </div>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight">
            Everything coordinated. Nothing wasted.
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            One platform for donors, patients, organizers and admins — built for the moments that
            matter most.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group relative rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 animate-float-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="h-11 w-11 rounded-xl bg-accent text-primary flex items-center justify-center mb-4 group-hover:bg-[image:var(--gradient-primary)] group-hover:text-primary-foreground transition-all">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
        <div className="relative overflow-hidden rounded-3xl bg-[image:var(--gradient-hero)] p-10 sm:p-16 text-primary-foreground shadow-[var(--shadow-elegant)]">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -left-10 -bottom-20 h-72 w-72 rounded-full bg-white/5 blur-3xl" />
          <div className="relative max-w-2xl">
            <h3 className="text-3xl sm:text-4xl font-bold">Ready to be someone's hero?</h3>
            <p className="mt-3 text-white/85 text-lg">
              Join thousands of donors who get notified the moment they're needed.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90"
              >
                <Link to="/donor-signup">Sign up as donor</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 bg-transparent"
              >
                <Link to="/camps">Find a camp near you</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
