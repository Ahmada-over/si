import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import UsersClient from "./users-client";

export const instant = false;

export default async function UsersPage() {
  const { userId, orgId } = await auth();

  if (!userId) redirect("/signin");
  if (!orgId) redirect("/onboarding");

  const organization = await prisma.organization.findUnique({
    where: { clerkOrgId: orgId },
  });

  if (!organization) redirect("/onboarding");

  const users = await prisma.user.findMany({
    where: { organizationId: organization.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return (
    <div className="p-5 md:p-8">
      <UsersClient users={users} />
    </div>
  );
}
