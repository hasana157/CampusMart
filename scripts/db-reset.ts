import { spawnSync } from "node:child_process";
const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) throw new Error("Set DATABASE_URL to an explicitly named local/test CampusMart database.");
const url = new URL(rawUrl);
if (!/(campusmart|test)/i.test(url.pathname)) throw new Error("Refusing reset: database name must contain campusmart or test.");
if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") throw new Error("Refusing reset: only localhost databases are allowed.");
const result = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", ["prisma", "migrate", "reset", "--force", "--skip-seed"], { stdio: "inherit", env: process.env });
if (result.status !== 0) process.exit(result.status ?? 1);
