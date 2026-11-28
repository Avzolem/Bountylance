import Link from "next/link";
import CampaignList from "@/components/CampaignList";

export const metadata = { title: "Mis campañas | Bountylance" };

export default function NegocioPage() {
  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Mis campañas</h1>
          <p className="mt-2 max-w-xl text-ink-soft">
            Cada campaña dura una semana. Al cerrarla, la SI te propone la siguiente con lo que sí funcionó.
          </p>
        </div>
        <Link href="/negocio/nueva" className="btn btn-pink">
          Nueva campaña
        </Link>
      </div>
      <CampaignList role="negocio" />
    </div>
  );
}
