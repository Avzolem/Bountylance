import { requireUser } from "@/lib/auth";
import { handle, readJson } from "@/lib/http";
import { generateCampaign } from "@/lib/si";
import { spendSi } from "@/lib/store";
import { UserError } from "@/lib/submit";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handle(async () => {
    await requireUser(request);
    const body = await readJson(request);
    const product = String(body.product ?? "").trim();
    if (product.length < 15) {
      throw new UserError("Cuéntanos un poco más de tu producto: qué vendes, a quién y a qué precio.");
    }
    await spendSi();
    return generateCampaign(product.slice(0, 2000));
  });
}
