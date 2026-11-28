import { Suspense } from "react";
import NewCampaign from "@/components/NewCampaign";

export const metadata = { title: "Nueva campaña | Bountylance" };

export default function Page() {
  return (
    <Suspense>
      <NewCampaign />
    </Suspense>
  );
}
