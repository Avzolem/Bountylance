import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";
import { generateNextCampaign } from "@/lib/si";
import { assertOwner, getCampaignDetail, spendSi } from "@/lib/store";
import { UserError } from "@/lib/submit";

export const maxDuration = 60;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const userId = await requireUser(request);
    const { campaign, submissions } = await getCampaignDetail((await params).id);
    assertOwner(campaign, userId);
    if (campaign.status !== "cerrada") {
      throw new UserError("Cierra la campaña antes de generar la de la próxima semana.");
    }
    const results = submissions
      .filter((s) => s.review === "aprobado")
      .map((s) => ({ title: s.title, views: s.views, orders: s.orders }));
    await spendSi();
    const draft = await generateNextCampaign(campaign, results);
    return { draft, product: campaign.product, business: campaign.business };
  });
}
