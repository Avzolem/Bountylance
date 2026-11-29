import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";
import { addOrder } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => addOrder((await params).id, await requireUser(request)));
}
