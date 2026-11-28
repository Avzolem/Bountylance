import { handle, readJson } from "@/lib/http";
import { createCampaign, listCampaigns } from "@/lib/store";

export async function GET(request: Request) {
  const business = new URL(request.url).searchParams.get("business") ?? undefined;
  return handle(() => listCampaigns({ business }));
}

export async function POST(request: Request) {
  return handle(async () => createCampaign(await readJson(request)));
}
