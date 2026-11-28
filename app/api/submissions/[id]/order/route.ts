import { handle } from "@/lib/http";
import { addOrder } from "@/lib/store";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => addOrder((await params).id));
}
