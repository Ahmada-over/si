"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import {
  OrganizationSwitcher,
  SignOutButton,
  UserButton,
} from "@clerk/nextjs";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Utilisateurs", href: "/dashboard/users", icon: Users },
  { name: "Journaux d'audit", href: "/dashboard/audit", icon: FileText },
  { name: "Paramètres", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#1f1f1f] bg-[#111111] md:flex">
        <div className="flex h-20 items-center border-b border-[#1f1f1f] px-5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-[#d4ff00] text-sm font-bold text-black">
              SI
            </span>
            <span className="font-semibold">SI SaaS</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navigation.map(({ name, href, icon: Icon }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm transition-colors ${
                  active
                    ? "bg-[#d4ff00] font-semibold text-black"
                    : "text-zinc-400 hover:bg-[#1a1a1a] hover:text-white"
                }`}
              >
                <Icon className="size-4" />
                {name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#1f1f1f] p-4">
          <SignOutButton redirectUrl="/">
            <button className="flex w-full items-center gap-3 rounded-full px-4 py-3 text-sm text-zinc-400 transition-colors hover:bg-[#1a1a1a] hover:text-white">
              <LogOut className="size-4" />
              Déconnexion
            </button>
          </SignOutButton>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-[#1f1f1f] bg-[#0a0a0a]/95 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-[#d4ff00] text-xs font-bold text-black md:hidden">
              SI
            </span>
            <OrganizationSwitcher
              appearance={{
                elements: {
                  rootBox: "text-white",
                  organizationSwitcherTrigger:
                    "rounded-full border border-[#1f1f1f] bg-[#111111] px-4 py-2 text-white hover:bg-[#1a1a1a]",
                },
              }}
            />
          </div>

          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-10",
              },
            }}
          />
        </header>

        <main className="min-h-[calc(100vh-80px)] bg-[#0a0a0a]">
          {children}
        </main>
      </div>
    </div>
  );
}
