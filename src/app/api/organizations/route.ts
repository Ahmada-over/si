import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function createSlug(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  const suffix = crypto.randomUUID().slice(0, 8);
  return `${base || "organisation"}-${suffix}`;
}

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  let body: { name?: string; clerkOrgId?: string; userEmail?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const name = body.name?.trim();
  const clerkOrgId = body.clerkOrgId?.trim();
  const userEmail = body.userEmail?.trim().toLowerCase();

  if (!name || !clerkOrgId || !userEmail) {
    return NextResponse.json(
      { error: "name, clerkOrgId et userEmail sont requis" },
      { status: 400 },
    );
  }

  try {
    const existingOrganization = await prisma.organization.findUnique({
      where: { clerkOrgId },
    });

    const organization = existingOrganization
      ? await prisma.organization.update({
          where: { id: existingOrganization.id },
          data: { name },
        })
      : await prisma.organization.create({
          data: {
            name,
            slug: createSlug(name),
            clerkOrgId,
          },
        });

    const existingUser = await prisma.user.findUnique({
      where: { clerkUserId: userId },
    });

    const user = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            email: userEmail,
            role: "admin",
            status: "active",
            organizationId: organization.id,
          },
        })
      : await prisma.user.create({
          data: {
            clerkUserId: userId,
            email: userEmail,
            role: "admin",
            status: "active",
            organizationId: organization.id,
          },
        });

    await prisma.auditLog.create({
      data: {
        organizationId: organization.id,
        userId: user.id,
        action: "organization.synced",
        entityType: "organization",
        entityId: organization.id,
        metadata: {
          name,
          clerkOrgId,
          createdBy: userEmail,
        },
      },
    });

    return NextResponse.json(
      organization,
      { status: existingOrganization ? 200 : 201 },
    );
  } catch (error) {
    console.error("Erreur création organisation:", error);

    const prismaError = error as { code?: string; meta?: unknown };

    if (prismaError.code === "P2002") {
      return NextResponse.json(
        { error: "Cette organisation ou cet utilisateur existe déjà." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Impossible de créer l’organisation" },
      { status: 500 },
    );
  }
}
