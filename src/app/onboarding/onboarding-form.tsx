"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOrganizationList, useUser } from "@clerk/nextjs";

export default function OnboardingForm() {
  const router = useRouter();
  const { user, isLoaded: isUserLoaded } = useUser();
  const { isLoaded, createOrganization, setActive } = useOrganizationList();
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isLoaded || !isUserLoaded || !createOrganization || !setActive) {
      setError("Clerk est encore en cours de chargement.");
      return;
    }

    const email = user?.primaryEmailAddress?.emailAddress;
    if (!email) {
      setError("Aucune adresse email principale n’est disponible.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const organization = await createOrganization({ name: name.trim() });

      await setActive({ organization: organization.id });

      const response = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: organization.name,
          clerkOrgId: organization.id,
          userEmail: email,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Impossible d’enregistrer l’organisation.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label className="block text-sm text-zinc-400">
        Nom de l’organisation
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={80}
          placeholder="Mon entreprise"
          className="mt-2 h-12 w-full rounded-2xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-white outline-none placeholder:text-zinc-600 focus:border-[#d4ff00]"
        />
      </label>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={submitting || !isLoaded || !isUserLoaded}
        className="mt-6 h-12 w-full rounded-full bg-[#d4ff00] font-semibold text-black transition-colors hover:bg-[#e1ff52] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Création…" : "Créer l’organisation"}
      </button>
    </form>
  );
}
