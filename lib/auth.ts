import { auth } from "@clerk/nextjs/server";
import { UserError } from "./submit";

/**
 * Exige una sesión de Clerk para las acciones que cambian datos. Los comandos del demo
 * entran con DEMO_KEY en la cabecera `x-demo-key`. Devuelve el id del usuario, o "demo".
 */
export async function requireUser(request: Request): Promise<string> {
  const demoKey = process.env.DEMO_KEY;
  if (demoKey && request.headers.get("x-demo-key") === demoKey) return "demo";
  const { userId } = await auth();
  if (!userId) throw new UserError("Inicia sesión para continuar.", 401);
  return userId;
}
