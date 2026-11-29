import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";
import { refreshViews } from "@/lib/store";

export const maxDuration = 60;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => refreshViews((await params).id, await requireUser(request)));
}
