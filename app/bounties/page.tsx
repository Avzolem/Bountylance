import PublicBounties from "@/components/PublicBounties";

export const metadata = { title: "Todos los bounties | Bountylance" };

export default function BountiesPage() {
  return (
    <div className="pt-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Todos los bounties</h1>
      <p className="mt-2 max-w-xl text-ink-soft">
        Cada negocio publica una recompensa y los creadores la ganan con sus clips. Abre uno para ver su reparto en vivo.
      </p>
      <PublicBounties />
    </div>
  );
}
