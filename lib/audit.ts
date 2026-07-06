import { prisma } from "./db"
import type { AuditAction, Prisma } from "@prisma/client"

// Append a row to the security/audit trail. Best-effort — never throws into the
// caller's happy path (a failed audit write shouldn't break a login or key op).
export async function audit(
  action: AuditAction,
  opts: {
    actorId?: string | null
    targetType?: string
    targetId?: string
    metadata?: Prisma.InputJsonValue
    ip?: string | null
    userAgent?: string | null
  } = {},
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        actorId: opts.actorId ?? null,
        targetType: opts.targetType,
        targetId: opts.targetId,
        metadata: opts.metadata,
        ipAddress: opts.ip ?? null,
        userAgent: opts.userAgent ?? null,
      },
    })
  } catch (err) {
    console.error("audit write failed", err)
  }
}

// Pull caller IP + user agent from request headers for logging.
export function clientMeta(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null
  const userAgent = request.headers.get("user-agent")
  return { ip, userAgent }
}
