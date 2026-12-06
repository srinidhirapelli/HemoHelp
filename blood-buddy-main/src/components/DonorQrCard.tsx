import { cn } from "@/lib/utils";

interface DonorQrCardProps {
  code: string;
  label?: string;
  points?: number;
  className?: string;
}

function makeQrCells(code: string) {
  const normalized = code || "HEMOHELP";
  const cells: boolean[] = [];
  let seed = 0;

  for (let i = 0; i < normalized.length; i += 1) {
    seed = (seed * 31 + normalized.charCodeAt(i)) % 9973;
  }

  for (let row = 0; row < 13; row += 1) {
    for (let col = 0; col < 13; col += 1) {
      const inTopLeft = row < 4 && col < 4;
      const inTopRight = row < 4 && col > 8;
      const inBottomLeft = row > 8 && col < 4;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const edge = row % 4 === 0 || row % 4 === 3 || col % 4 === 0 || col % 4 === 3;
        cells.push(edge || (row % 4 === 1 && col % 4 === 1));
        continue;
      }

      cells.push((seed + row * 17 + col * 29 + row * col) % 5 < 2);
    }
  }

  return cells;
}

export function DonorQrCard({
  code,
  label = "Donor reward QR",
  points,
  className,
}: DonorQrCardProps) {
  const cells = makeQrCells(code);

  return (
    <div className={cn("rounded-lg border border-border bg-white p-3 text-slate-950", className)}>
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="grid h-24 w-24 shrink-0 grid-cols-[repeat(13,minmax(0,1fr))] gap-0.5 rounded-md border border-slate-200 bg-white p-1">
          {cells.map((filled, index) => (
            <span
              key={`${code}-${index}`}
              className={filled ? "rounded-[1px] bg-slate-950" : "rounded-[1px] bg-white"}
            />
          ))}
        </div>
        <div className="min-w-0">
          <div className="break-all font-mono text-sm font-bold">{code}</div>
          {typeof points === "number" ? (
            <div className="mt-2 text-sm font-semibold text-primary">{points} points</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
