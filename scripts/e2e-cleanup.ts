import { prisma } from "../src/lib/db";
import { cleanupE2ERun } from "../tests/e2e/helpers/fixtures";

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("E2E cleanup is disabled in production.");
  }

  const runId = process.argv[2];
  if (!runId) {
    throw new Error("Usage: npx tsx scripts/e2e-cleanup.ts <run-id>");
  }

  await cleanupE2ERun(runId);
  console.log(`Removed E2E data for run ID "${runId}".`);
}

main()
  .catch((error: unknown) => {
    console.error("E2E cleanup failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
