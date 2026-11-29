import { requireUser } from "@/lib/auth";
import { handle, readJson } from "@/lib/http";
import { createSubmission } from "@/lib/store";

export const maxDuration = 60;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireUser(request);
    const body = await readJson(request);
    return createSubmission((await params).id, body.creator, body.url, { agent: body.agent !== false });
  });
}
