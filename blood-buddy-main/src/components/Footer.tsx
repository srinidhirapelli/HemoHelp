import { Droplet } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-surface mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[image:var(--gradient-primary)]">
              <Droplet className="h-4 w-4 text-primary-foreground" fill="currentColor" />
            </div>
            <span className="font-bold">HemoHelp</span>
            <span className="text-sm text-muted-foreground">— Every drop saves a life.</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 HemoHelp. Built with care.</p>
        </div>
      </div>
    </footer>
  );
}
