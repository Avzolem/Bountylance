"use client";

import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import SignInFirst from "@/components/SignInFirst";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { otherRole, switchRole, useSession } from "@/lib/session";

export default function Header() {
  const router = useRouter();
  const { role, name, ready } = useSession();
  const home =
    role === "negocio" ? "/negocio" : role === "creador" ? "/creador" : "/";

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-5 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-2"
        aria-label="Bountylance, inicio"
      >
        <Logo />
      </Link>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link href="/bounties" className="btn btn-sun btn-small">
          Bounties
        </Link>
        {ready && role && name ? (
          <nav className="flex items-center gap-2" aria-label="Tu sesión">
            <Link
              href={home}
              className="chip hidden max-w-[11rem] overflow-hidden text-ellipsis min-[480px]:inline-flex sm:max-w-none"
            >
              <span
                className={`h-2 w-2 rounded-full ${role === "negocio" ? "bg-pink" : "bg-blue"}`}
                aria-hidden
              />
              {name}
            </Link>
            <button
              type="button"
              className="btn btn-small"
              onClick={() => {
                // Si ya entraste antes con el otro rol, cambia de inmediato; si no, te lleva a elegir nombre.
                const next = switchRole();
                router.push(next ? `/${next}` : "/#entrar");
              }}
            >
              <span className="sm:hidden">Cambiar</span>
              <span className="hidden sm:inline">
                Cambiar a {otherRole(role)}
              </span>
            </button>
          </nav>
        ) : (
          <Show when="signed-in">
            <Link href="/#entrar" className="btn btn-small">
              Elegir rol
            </Link>
          </Show>
        )}
        <Show when="signed-out">
          <SignInFirst label="Entrar" className="btn btn-small" />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </header>
  );
}
