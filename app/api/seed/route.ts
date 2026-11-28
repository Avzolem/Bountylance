import { handle } from "@/lib/http";
import { seedIfEmpty } from "@/lib/store";

export async function POST() {
  return handle(async () => ({ created: await seedIfEmpty() }));
}
