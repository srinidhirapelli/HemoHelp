import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("blood-buddy-main", ".vercel", "output");
const target = resolve(".vercel", "output");

mkdirSync(resolve(".vercel"), { recursive: true });
rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
