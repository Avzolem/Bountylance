import CampaignList from "@/components/CampaignList";

export const metadata = { title: "Bounties abiertos | Bountylance" };

export default function CreadorPage() {
  return (
    <div className="pt-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Bounties abiertos</h1>
      <p className="mt-2 max-w-xl text-ink-soft">
        Elige un negocio, sube tu clip y pega el enlace. Entre más vistas y pedidos traigas, más te toca del bounty.
      </p>
      <CampaignList role="creador" />
    </div>
  );
}
