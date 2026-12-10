"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Shield, UserRound, X } from "lucide-react";

export type OrganizationUser = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  role: string;
  status: string;
  createdAt: Date;
};

export default function UsersClient({ users }: { users: OrganizationUser[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [submitting, setSubmitting] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function inviteMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Impossible d’envoyer l’invitation");

      setEmail("");
      setRole("member");
      setOpen(false);
      router.refresh();
    } catch (inviteError) {
      setError(inviteError instanceof Error ? inviteError.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  async function revokeUser(userId: string) {
    setRevoking(userId);
    setError("");

    try {
      const response = await fetch(`/api/users/${userId}`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de révoquer l’utilisateur");
      router.refresh();
    } catch (revokeError) {
      setError(revokeError instanceof Error ? revokeError.message : "Une erreur est survenue");
    } finally {
      setRevoking(null);
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">Gestion des accès</p>
          <h1 className="mt-1 text-2xl font-semibold">Utilisateurs</h1>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#d4ff00] px-5 text-sm font-semibold text-black transition-colors hover:bg-[#e1ff52]"
        >
          <Plus className="size-4" />
          Inviter un membre
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-[#1f1f1f] bg-[#111111]">
        <div className="hidden grid-cols-[minmax(220px,1fr)_140px_120px_160px_120px] gap-4 border-b border-[#1f1f1f] px-5 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500 md:grid">
          <span>Nom / Email</span>
          <span>Rôle</span>
          <span>Statut</span>
          <span>Date d’ajout</span>
          <span className="text-right">Action</span>
        </div>

        {users.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-zinc-500">Aucun utilisateur dans cette organisation.</div>
        ) : (
          users.map((user) => {
            const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || "Utilisateur";
            const active = user.status === "active";

            return (
              <div key={user.id} className="grid gap-4 border-b border-[#1f1f1f] px-5 py-4 last:border-0 md:grid-cols-[minmax(220px,1fr)_140px_120px_160px_120px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1a1a1a] text-[#d4ff00]">
                    {user.role === "admin" ? <Shield className="size-4" /> : <UserRound className="size-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{name}</p>
                    <p className="truncate text-sm text-zinc-500">{user.email}</p>
                  </div>
                </div>

                <span className="text-sm capitalize text-zinc-300">{user.role === "admin" ? "Admin" : "Membre"}</span>

                <div>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                    {active ? "Actif" : "Révoqué"}
                  </span>
                </div>

                <span className="text-sm text-zinc-400">
                  {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(user.createdAt))}
                </span>

                <div className="md:text-right">
                  {active && (
                    <button
                      type="button"
                      disabled={revoking === user.id}
                      onClick={() => revokeUser(user.id)}
                      className="rounded-full border border-orange-500/30 px-4 py-2 text-xs font-semibold text-orange-400 transition-colors hover:border-orange-500/60 hover:bg-orange-500/10 disabled:opacity-50"
                    >
                      {revoking === user.id ? "Révocation…" : "Révoquer"}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <form onSubmit={inviteMember} className="w-full max-w-md rounded-3xl border border-[#1f1f1f] bg-[#111111] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-[#d4ff00]">Nouvelle invitation</p>
                <h2 className="mt-1 text-xl font-semibold">Inviter un membre</h2>
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full border border-[#1f1f1f] text-zinc-400">
                <X className="size-4" />
              </button>
            </div>

            <label className="mt-6 block text-sm text-zinc-400">
              Adresse email
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="membre@entreprise.fr"
                className="mt-2 h-12 w-full rounded-2xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-white outline-none placeholder:text-zinc-600 focus:border-[#d4ff00]"
              />
            </label>

            <label className="mt-4 block text-sm text-zinc-400">
              Rôle
              <select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-white outline-none focus:border-[#d4ff00]"
              >
                <option value="member">Membre</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 h-12 w-full rounded-full bg-[#d4ff00] font-semibold text-black transition-colors hover:bg-[#e1ff52] disabled:opacity-60"
            >
              {submitting ? "Création…" : "Envoyer l’invitation"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
