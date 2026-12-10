import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  _request: Request,
  context: RouteContext<"/api/users/[id]">,
) {
  const { userId, orgId, orgRole } = await auth();

  if (!userId || !orgId) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (orgRole !== "org:admin") {
    return NextResponse.json(
      { error: "Droits administrateur requis" },
      { status: 403 },
    );
  }

  const { id } = await context.params;

  try {
    const organization = await prisma.organization.findUnique({
      where: { clerkOrgId: orgId },
    });

    if (!organization) {
      return NextResponse.json(
        { error: "Organisation introuvable" },
        { status: 404 },
      );
    }

    const target = await prisma.user.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
    });

    if (!target) {
      return NextResponse.json(
        { error: "Utilisateur introuvable" },
        { status: 404 },
      );
    }

    if (target.clerkUserId === userId) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas révoquer votre propre compte" },
        { status: 403 },
      );
    }

    if (target.status === "revoked") {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const actor = await prisma.user.findFirst({
      where: {
        organizationId: organization.id,
        clerkUserId: userId,
      },
    });

    await prisma.user.update({
      where: { id: target.id },
      data: { status: "revoked" },
    });

    await prisma.invitation.updateMany({
      where: {
        organizationId: organization.id,
        email: target.email,
        acceptedAt: null,
      },
      data: {
        expiresAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        organizationId: organization.id,
        userId: actor?.id,
        action: "user.revoked",
        entityType: "user",
        entityId: target.id,
        metadata: {
          email: target.email,
          previousStatus: target.status,
        },
      },
    });

    try {
      const client = await clerkClient();
      await client.users.updateUserMetadata(target.clerkUserId, {
        publicMetadata: { revoked: true },
      });
      await client.users.banUser(target.clerkUserId);
    } catch (clerkError) {
      console.error("Erreur synchronisation révocation Clerk:", clerkError);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Erreur révocation utilisateur:", error);
    return NextResponse.json(
      { error: "Impossible de révoquer l’utilisateur" },
      { status: 500 },
    );
  }
}
