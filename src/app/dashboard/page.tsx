import { Activity, Mail, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/card";

export const instant = false;

export default async function DashboardPage() {
	await connection();

	const { userId, orgId } = await auth();

	if (!userId) redirect("/signin");
	if (!orgId) redirect("/onboarding");

	const organization = await prisma.organization.findUnique({
		where: { clerkOrgId: orgId },
	});

	if (!organization) redirect("/onboarding");

	const today = new Date();
	today.setUTCHours(0, 0, 0, 0);

	const [activeMembers, pendingInvitations, todayActions] = await Promise.all([
		prisma.user
			.count({ where: { organizationId: organization.id, status: "active" } })
			.catch((error: unknown) => {
				console.error("Erreur comptage des membres:", error);
				return 0;
			}),
		prisma.invitation
			.count({
				where: { organizationId: organization.id, acceptedAt: null },
			})
			.catch((error: unknown) => {
				console.error("Erreur comptage des invitations:", error);
				return 0;
			}),
		prisma.auditLog
			.count({
				where: { organizationId: organization.id, createdAt: { gte: today } },
			})
			.catch((error: unknown) => {
				console.error("Erreur comptage des actions:", error);
				return 0;
			}),
	]);

	const stats = [
		{
			label: "Membres actifs",
			value: activeMembers,
			icon: Users,
			detail: "Utilisateurs actifs",
		},
		{
			label: "Invitations en attente",
			value: pendingInvitations,
			icon: Mail,
			detail: "Invitations non acceptées",
		},
		{
			label: "Actions récentes",
			value: todayActions,
			icon: Activity,
			detail: "Actions depuis aujourd’hui",
		},
	];

	return (
		<div className="p-5 md:p-8">
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{stats.map(({ label, value, icon: Icon, detail }) => (
					<Card key={label}>
						<CardContent>
							<div className="flex items-start justify-between">
								<div>
									<p className="text-sm text-zinc-500">{label}</p>
									<p className="mt-3 text-4xl font-semibold text-white">
										{value}
									</p>
									<p className="mt-2 text-xs text-[#d4ff00]">{detail}</p>
								</div>
								<div className="grid size-11 place-items-center rounded-full bg-[#d4ff00] text-black">
									<Icon className="size-5" />
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<Card className="mt-4">
				<CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<p className="text-sm font-medium text-[#d4ff00]">Tableau de bord</p>
						<h1 className="mt-2 text-2xl font-semibold text-white">
							Bienvenue dans {organization.name}
						</h1>
						<p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
							Gérez les membres de votre organisation et suivez son activité
							récente.
						</p>
					</div>
					<Link
						href="/dashboard/users"
						className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[#d4ff00] px-6 font-semibold text-black transition-colors hover:bg-[#e1ff52]"
					>
						Inviter un membre
					</Link>
				</CardContent>
			</Card>
		</div>
	);
}
