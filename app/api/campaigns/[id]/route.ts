import { handle } from "@/lib/http";
import { getCampaignDetail } from "@/lib/store";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => getCampaignDetail((await params).id));
}
