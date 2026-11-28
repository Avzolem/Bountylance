import { Suspense } from "react";
import CampaignBoard from "@/components/CampaignBoard";

export const metadata = { title: "Tablero de campaña | Bountylance" };

export default function Page() {
  return (
    <Suspense>
      <CampaignBoard role="negocio" />
    </Suspense>
  );
}
