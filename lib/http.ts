import { SiError } from "./si";
import { UserError } from "./submit";
import { ViewsError } from "./views";

/** Ejecuta una ruta API y convierte los errores conocidos en respuestas legibles. */
export async function handle(fn: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json((await fn()) ?? { ok: true });
  } catch (error) {
    if (error instanceof UserError) return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof ViewsError) {
      return Response.json({ error: error.message }, { status: error.code === "fetch_failed" ? 502 : 400 });
    }
    if (error instanceof SiError) return Response.json({ error: error.message }, { status: 502 });
    console.error(error);
    return Response.json({ error: "Algo salió mal de nuestro lado. Intenta de nuevo." }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
