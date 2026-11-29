import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";
import { seedIfEmpty } from "@/lib/store";

export async function POST(request: Request) {
  return handle(async () => {
    await requireUser(request);
    return { created: await seedIfEmpty() };
  });
}
