import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AuditPage() {
  await connection();

  const { userId, orgId } = await auth();
  if (!userId) redirect("/signin");
  if (!orgId) redirect("/onboarding");

  const organization = await prisma.organization.findUnique({
    where: { clerkOrgId: orgId },
  });

  if (!organization) redirect("/onboarding");

  const logs = await prisma.auditLog.findMany({
    where: { organizationId: organization.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="p-5 md:p-8">
      <div>
        <p className="text-sm text-zinc-500">Sécurité et traçabilité</p>
        <h1 className="mt-1 text-2xl font-semibold">Journaux d’audit</h1>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-[#1f1f1f] bg-[#111111]">
        {logs.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-zinc-500">
            Aucun événement enregistré.
          </div>
        ) : (
          logs.map((log: { id: string; action: string; entityType: string; entityId: string | null; createdAt: Date }) => (
            <div
              key={log.id}
              className="border-b border-[#1f1f1f] px-5 py-4 last:border-0"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{log.action}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    {log.entityType}
                    {log.entityId ? ` · ${log.entityId}` : ""}
                  </p>
                </div>
                <time className="text-xs text-zinc-500">
                  {new Intl.DateTimeFormat("fr-FR", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(log.createdAt))}
                </time>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
