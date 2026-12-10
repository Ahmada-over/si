import { ArrowRight, BarChart3, LockKeyhole, Users } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";

const features = [
	{
		icon: BarChart3,
		title: "Pilotage en temps réel",
		description:
			"Visualisez vos métriques clés et prenez des décisions plus rapidement.",
	},
	{
		icon: Users,
		title: "Équipe centralisée",
		description:
			"Invitez vos collaborateurs et gérez les accès depuis un seul espace.",
	},
	{
		icon: LockKeyhole,
		title: "Sécurité renforcée",
		description:
			"Vos données sont protégées avec des contrôles modernes à chaque niveau.",
	},
];

export default function Home() {
	return (
		<main className="min-h-screen overflow-hidden bg-[#0a0a0a] text-white">
			<nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
				<Link
					href="/"
					className="flex items-center gap-2 text-lg font-semibold"
				>
					<span className="grid size-9 place-items-center rounded-full bg-[#d4ff00] text-sm font-bold text-black">
						SI
					</span>
					SI SaaS
				</Link>
				<div className="flex items-center gap-3">
					<Link
						href="/sign-in"
						className="hidden rounded-full px-5 py-2.5 text-sm font-medium text-zinc-300 hover:text-white sm:block"
					>
						Se connecter
					</Link>
					<Link
						href="/sign-up"
						className="rounded-full bg-[#d4ff00] px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-[#e1ff52]"
					>
						Commencer
					</Link>
					<UserButton />
				</div>
			</nav>

			<section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pt-24">
				<div>
					<div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#2a2a2a] bg-[#111111] px-4 py-2 text-xs font-medium text-zinc-300">
						<span className="size-2 rounded-full bg-[#d4ff00]" />
						Une nouvelle façon de piloter votre activité
					</div>
					<h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
						Votre entreprise,
						<br />
						<span className="text-[#d4ff00]">sans friction.</span>
					</h1>
					<p className="mt-7 max-w-xl text-lg leading-8 text-zinc-400">
						Centralisez vos équipes, vos données et vos opérations dans une
						plateforme pensée pour aller vite.
					</p>
					<div className="mt-9 flex flex-wrap gap-3">
						<Link
							href="/signup"
							className="flex h-12 items-center gap-2 rounded-full bg-[#d4ff00] px-6 font-semibold text-black transition hover:bg-[#e1ff52]"
						>
							Essayer gratuitement{" "}
							<ArrowRight className="size-4" />
						</Link>
						<Link
							href="#fonctionnalites"
							className="flex h-12 items-center rounded-full border border-[#2a2a2a] px-6 font-medium text-zinc-200 transition hover:border-[#d4ff00]"
						>
							Découvrir
						</Link>
					</div>
				</div>

				<div className="relative">
					<div className="absolute -inset-10 rounded-full bg-[#d4ff00]/5 blur-3xl" />
					<div className="relative rounded-[28px] border border-[#1f1f1f] bg-[#111111] p-5 shadow-2xl">
						<div className="flex items-center justify-between border-b border-[#1f1f1f] pb-4">
							<div>
								<p className="text-xs text-zinc-500">Revenu mensuel</p>
								<p className="mt-1 text-2xl font-semibold">
									48 240 €
								</p>
							</div>
							<span className="rounded-full bg-[#d4ff00]/10 px-3 py-1 text-xs font-semibold text-[#d4ff00]">
								+18,6 %
							</span>
						</div>
						<div className="mt-5 grid grid-cols-12 items-end gap-2 h-44">
							{[38, 52, 44, 68, 58, 82, 74, 92, 78, 96, 88, 100].map(
								(height, index) => (
									<div
										key={index}
										className="rounded-t-sm bg-[#d4ff00]"
										style={{
											height: `${height}%`,
											opacity: 0.35 + index * 0.055,
										}}
									/>
								)
							)}
						</div>
					</div>
				</div>
			</section>

			<section
				id="fonctionnalites"
				className="mx-auto max-w-7xl px-6 pb-24 lg:px-10"
			>
				<div className="grid gap-4 md:grid-cols-3">
					{features.map(({ icon: Icon, title, description }) => (
						<article
							key={title}
							className="rounded-3xl border border-[#1f1f1f] bg-[#111111] p-6"
						>
							<div className="grid size-11 place-items-center rounded-full bg-[#d4ff00] text-black">
								<Icon className="size-5" />
							</div>
							<h2 className="mt-6 text-xl font-semibold">{title}</h2>
							<p className="mt-2 leading-7 text-zinc-400">
								{description}
							</p>
						</article>
					))}
				</div>
			</section>
		</main>
	);
}
