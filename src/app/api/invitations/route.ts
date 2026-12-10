import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";

export async function POST(request: Request) {
  const { userId, orgId, orgRole } = await auth();

  if (!userId || !orgId) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (orgRole !== "org:admin") {
    return NextResponse.json(
      { error: "Seuls les administrateurs peuvent envoyer des invitations" },
      { status: 403 },
    );
  }

  let body: { email?: string; role?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  const role = body.role === "admin" ? "admin" : "member";

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Adresse email invalide" }, { status: 400 });
  }

  try {
    const organization = await prisma.organization.findUnique({
      where: { clerkOrgId: orgId },
    });

    if (!organization) {
      return NextResponse.json({ error: "Organisation introuvable" }, { status: 404 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { organizationId: organization.id, email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Cette personne appartient déjà à l’organisation" },
        { status: 409 },
      );
    }

    const existingInvitation = await prisma.invitation.findFirst({
      where: {
        organizationId: organization.id,
        email,
        acceptedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    if (existingInvitation) {
      return NextResponse.json(
        { error: "Une invitation est déjà en attente" },
        { status: 409 },
      );
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const invitation = await prisma.invitation.create({
      data: {
        organizationId: organization.id,
        email,
        role,
        token,
        expiresAt,
      },
    });

    const actor = await prisma.user.findFirst({
      where: {
        organizationId: organization.id,
        clerkUserId: userId,
      },
    });

    let emailSent = false;

    if (resend) {
      const appUrl = (
        process.env.NEXT_PUBLIC_APP_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "http://localhost:3000"
      ).replace(/\/$/, "");
      const inviteUrl = `${appUrl}/invite?token=${encodeURIComponent(token)}`;

      try {
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "SI SaaS <onboarding@resend.dev>",
          to: email,
          subject: `Invitation à rejoindre ${organization.name}`,
          html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#171717">
              <h1>Vous avez été invité·e</h1>
              <p>Rejoignez <strong>${organization.name}</strong> sur SI SaaS.</p>
              <p><a href="${inviteUrl}" style="display:inline-block;background:#d4ff00;color:#000;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:700">Accepter l'invitation</a></p>
              <p style="font-size:12px;color:#737373">Ce lien expire dans 24 heures.</p>
            </div>
          `,
        });
        emailSent = true;
      } catch (emailError) {
        console.error("Erreur envoi email invitation:", emailError);
      }
    } else {
      console.error("Erreur envoi email invitation: RESEND_API_KEY n'est pas configurée");
    }

    await prisma.auditLog.create({
      data: {
        organizationId: organization.id,
        userId: actor?.id,
        action: "invitation.sent",
        entityType: "invitation",
        entityId: invitation.id,
        metadata: {
          email,
          role,
          expiresAt,
          emailSent,
        },
      },
    });

    return NextResponse.json(
      {
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        emailSent,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erreur création invitation:", error);
    return NextResponse.json(
      { error: "Impossible de créer l’invitation" },
      { status: 500 },
    );
  }
}
