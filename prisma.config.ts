import "dotenv/config" // Prisma 7 no longer auto-loads .env
import path from "node:path"
import { defineConfig } from "prisma/config"

// Prisma 7: connection URL and migration/seed config live here, not in schema.prisma.
// Read DATABASE_URL from the environment directly (with a harmless fallback) so
// `prisma generate` during a build (e.g. Vercel) doesn't fail when the URL isn't
// present at build time. `generate` doesn't connect; migrations/runtime use the
// real DATABASE_URL from the environment.
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://user:password@localhost:5432/writeflow",
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
})
