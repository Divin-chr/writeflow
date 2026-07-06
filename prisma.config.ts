import "dotenv/config" // Prisma 7 no longer auto-loads .env
import path from "node:path"
import { defineConfig, env } from "prisma/config"

// Prisma 7: connection URL and migration/seed config live here, not in schema.prisma.
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    url: env("DATABASE_URL"),
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
})
