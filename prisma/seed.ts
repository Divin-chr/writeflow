import { PrismaClient, Role, AuditAction } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { hashPassword } from "../lib/crypto"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@writeflow.local"
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "change-me-admin"
  const devEmail = process.env.SEED_DEV_EMAIL ?? "dev@writeflow.local"
  const devPassword = process.env.SEED_DEV_PASSWORD ?? "change-me-dev"

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Admin",
      role: Role.ADMIN,
      mfaEnabled: true, // MFA is mandatory for all accounts
      passwordHash: await hashPassword(adminPassword),
    },
  })

  const developer = await prisma.user.upsert({
    where: { email: devEmail },
    update: {},
    create: {
      email: devEmail,
      name: "Sample Developer",
      role: Role.DEVELOPER,
      mfaEnabled: true,
      passwordHash: await hashPassword(devPassword),
    },
  })

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: AuditAction.USER_CREATED,
      targetType: "User",
      targetId: developer.id,
      metadata: { via: "seed" },
    },
  })

  console.log("Seeded users:")
  console.log(`  ADMIN     ${admin.email}     (password: ${adminPassword})`)
  console.log(`  DEVELOPER ${developer.email} (password: ${devPassword})`)
  console.log("Change these passwords immediately outside local dev.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
