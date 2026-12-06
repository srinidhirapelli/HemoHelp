import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/mock-data";
import { useState } from "react";
import { CheckCircle2, Droplet, Heart } from "lucide-react";
import { toast } from "sonner";
import { isValidIndianMobile } from "@/lib/phone";

export const Route = createFileRoute("/donor-signup")({
  head: () => ({
    meta: [
      { title: "Become a Donor — HemoHelp" },
      {
        name: "description",
        content:
          "Register as a blood donor and get notified when your blood type is urgently needed nearby.",
      },
    ],
  }),
  component: DonorSignup,
});

function DonorSignup() {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const phone = String(formData.get("phone") ?? "").replace(/\D/g, "");
    const address = String(formData.get("address") ?? "").trim();
    const age = Number(formData.get("age"));

    if (!isValidIndianMobile(phone)) {
      toast.error("Enter an Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    if (!address) {
      toast.error("Please enter your address.");
      return;
    }

    if (!Number.isFinite(age) || age < 18 || age > 65) {
      toast.error("You must be between 18 and 65 years old to register as a donor.");
      return;
    }

    setDone(true);
    toast.success("Welcome to HemoHelp 🩸", {
      description: "You're now part of the lifesaver community.",
    });
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 grid place-items-center px-4 py-20">
          <Card className="max-w-md w-full p-8 text-center animate-float-up">
            <div className="mx-auto h-14 w-14 rounded-full bg-success/15 text-success grid place-items-center mb-4">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-bold">You're registered!</h1>
            <p className="text-muted-foreground mt-2">
              We'll notify you the moment a {bloodGroup} request appears near you.
            </p>
            <div className="mt-6 flex gap-3 justify-center">
              <Button asChild variant="outline">
                <Link to="/camps">Find a camp</Link>
              </Button>
              <Button asChild className="bg-primary hover:bg-primary/90">
                <Link to="/dashboard">View dashboard</Link>
              </Button>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-xl mx-auto">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-[image:var(--gradient-primary)] items-center justify-center shadow-[var(--shadow-glow)]">
            <Heart className="h-6 w-6 text-primary-foreground" fill="currentColor" />
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight">Become a Donor</h1>
          <p className="mt-3 text-muted-foreground">
            Takes 60 seconds. We'll only ping you when your blood type is genuinely needed.
          </p>
        </div>

        <Card className="mt-8 p-6 sm:p-8">
          <form onSubmit={submit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name" className="mb-2 block">
                  Full name
                </Label>
                <Input id="name" required placeholder="Your name" />
              </div>
              <div>
                <Label htmlFor="age" className="mb-2 block">
                  Age
                </Label>
                <Input id="age" name="age" type="number" min={18} max={65} required placeholder="18 - 65" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone" className="mb-2 block">
                  Phone number
                </Label>
                <Input id="phone" name="phone" type="tel" required placeholder="9876543210" maxLength={10} pattern="[6-9][0-9]{9}" />
              </div>
              <div>
                <Label htmlFor="city" className="mb-2 block">
                  City
                </Label>
                <Input id="city" name="city" required placeholder="Nellore" />
              </div>
            </div>

            <div>
              <Label htmlFor="address" className="mb-2 block">
                Address
              </Label>
              <Input id="address" name="address" required placeholder="House no, street, area" />
            </div>

            <div>
              <Label className="mb-2 block">Blood group</Label>
              <div className="grid grid-cols-4 gap-2">
                {BLOOD_GROUPS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setBloodGroup(g)}
                    className={`py-3 rounded-lg text-sm font-bold border transition-all ${
                      bloodGroup === g
                        ? "bg-primary text-primary-foreground border-primary shadow-[var(--shadow-glow)]"
                        : "bg-card border-border hover:border-primary/40"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-border bg-surface cursor-pointer">
              <input type="checkbox" defaultChecked className="mt-1 accent-[oklch(0.55_0.22_25)]" />
              <span>
                <span className="block font-medium text-sm">Available for emergency requests</span>
                <span className="block text-xs text-muted-foreground mt-0.5">
                  Get instant alerts when nearby patients urgently need your blood type.
                </span>
              </span>
            </label>

            <Button type="submit" size="lg" className="w-full bg-primary hover:bg-primary/90">
              <Droplet className="h-4 w-4" fill="currentColor" />
              Register as donor
            </Button>
          </form>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
