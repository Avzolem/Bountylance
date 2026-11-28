import EnterForm from "@/components/EnterForm";
import ClipStack from "@/components/ClipStack";

const STEPS = [
  {
    title: "Cuéntale a la SI qué vendes",
    text: "En un párrafo. La Super Intelligence escribe el brief, los ganchos, las reglas y te sugiere cuánto poner de bounty.",
  },
  {
    title: "Los creadores suben su clip y pegan el enlace",
    text: "Leemos las vistas reales de cada YouTube Short y TikTok, y la SI revisa que el clip sí hable de tu producto.",
  },
  {
    title: "El bounty se reparte solo",
    text: "Cada creador tiene su cupón. El presupuesto se divide según vistas y pedidos, y solo cobra completo quien cumple tus reglas. Al cierre, la SI te propone la campaña de la próxima semana.",
  },
];

export default function Home() {
  return (
    <div className="space-y-20 pt-6 sm:pt-10">
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h1 className="text-[clamp(2.6rem,7vw,5rem)] font-extrabold">
            Tu equipo de ventas ya existe. Está subiendo clips.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-soft sm:text-xl">
            Publica un bounty cada semana. Creadores freelance suben Shorts y TikToks de tu producto, y cobran según las
            vistas reales y los pedidos que traen. Sin vendedor, sin agencia.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#entrar" className="btn btn-pink">
              Publicar mi primer bounty
            </a>
            <a href="#entrar" className="btn">
              Quiero cobrar por mis clips
            </a>
          </div>
        </div>
        <ClipStack />
      </section>

      <section aria-labelledby="como">
        <h2 id="como" className="text-3xl font-extrabold sm:text-4xl">
          Una campaña nueva cada semana, sin que la armes tú
        </h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="sticker-flat p-5">
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-sun font-display font-extrabold">
                {i + 1}
              </span>
              <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="entrar" aria-labelledby="entrar-titulo" className="scroll-mt-8">
        <h2 id="entrar-titulo" className="text-3xl font-extrabold sm:text-4xl">
          ¿De qué lado estás?
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <EnterForm role="negocio" />
          <EnterForm role="creador" />
        </div>
      </section>
    </div>
  );
}
