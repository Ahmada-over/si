import OnboardingForm from "./onboarding-form";

export default function OnboardingPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0a0a0a] px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-[#d4ff00] text-lg font-bold text-black">
            SI
          </div>
          <h1 className="mt-5 text-3xl font-semibold text-white">
            Créez votre organisation
          </h1>
          <p className="mt-3 text-zinc-400">
            Configurez votre espace pour inviter votre équipe et commencer.
          </p>
        </div>

        <div className="rounded-3xl border border-[#1f1f1f] bg-[#111111] p-6">
          <OnboardingForm />
        </div>
      </div>
    </main>
  );
}
