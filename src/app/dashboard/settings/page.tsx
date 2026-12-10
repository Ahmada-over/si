export default function SettingsPage() {
  return (
    <div className="p-5 md:p-8">
      <div>
        <p className="text-sm text-zinc-500">Configuration</p>
        <h1 className="mt-1 text-2xl font-semibold">Paramètres</h1>
      </div>

      <section className="mt-6 rounded-3xl border border-[#1f1f1f] bg-[#111111] p-6">
        <h2 className="font-semibold">Organisation</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
          Les paramètres avancés de l’organisation seront disponibles prochainement.
        </p>
      </section>
    </div>
  );
}
