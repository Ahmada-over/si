import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  context: RouteContext<"/api/users/[id]/revoke">,
) {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const organization = await prisma.organization.findUnique({
      where: { clerkOrgId: orgId },
    });

    if (!organization) {
      return NextResponse.json({ error: "Organisation introuvable" }, { status: 404 });
    }

    const target = await prisma.user.findFirst({
      where: { id, organizationId: organization.id },
    });

    if (!target) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    }

    if (target.status === "revoked") {
      return NextResponse.json(target, { status: 200 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const revokedUser = await tx.user.update({
        where: { id: target.id },
        data: { status: "revoked" },
      });

      const actor = await tx.user.findFirst({
        where: { organizationId: organization.id, clerkUserId: userId },
      });

      await tx.auditLog.create({
        data: {
          organizationId: organization.id,
          userId: actor?.id,
          action: "user.revoked",
          entityType: "user",
          entityId: target.id,
          metadata: { email: target.email, previousStatus: target.status },
        },
      });

      return revokedUser;
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Erreur révocation utilisateur:", error);
    return NextResponse.json({ error: "Impossible de révoquer l’utilisateur" }, { status: 500 });
  }
}
