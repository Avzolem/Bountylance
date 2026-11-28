import { Suspense } from "react";
import CampaignBoard from "@/components/CampaignBoard";

export const metadata = { title: "Bounty | Bountylance" };

export default function Page() {
  return (
    <Suspense>
      <CampaignBoard role="creador" />
    </Suspense>
  );
}
