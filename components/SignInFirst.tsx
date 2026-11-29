"use client";

import { SignInButton } from "@clerk/nextjs";

/** Botón que abre el inicio de sesión de Clerk en una ventana, sin salir de la página. */
export default function SignInFirst({ label, className }: { label: string; className: string }) {
  return (
    <SignInButton mode="modal">
      <button type="button" className={className}>
        {label}
      </button>
    </SignInButton>
  );
}
