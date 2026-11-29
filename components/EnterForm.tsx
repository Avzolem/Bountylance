"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import SignInFirst from "@/components/SignInFirst";
import { useEffect, useState } from "react";
import { saveSession, savedName, type Role } from "@/lib/session";

const COPY = {
  negocio: {
    title: "Tengo un negocio",
    text: "Describe tu producto y la SI arma tu campaña de la semana. Tú solo pones el presupuesto.",
    label: "Nombre de tu negocio",
    placeholder: "Salsas Doña Mary",
    button: "Entrar como negocio",
    tone: "btn-pink",
    dot: "bg-pink",
  },
  creador: {
    title: "Hago clips",
    text: "Elige un bounty, sube tu Short o TikTok y pega el enlace. Cobras como freelance: por tus vistas y tus pedidos.",
    label: "Tu nombre o usuario",
    placeholder: "Ana López",
    button: "Entrar como creador",
    tone: "btn-ink",
    dot: "bg-blue",
  },
} as const;

export default function EnterForm({ role }: { role: Role }) {
  const router = useRouter();
  const copy = COPY[role];
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const { isSignedIn, user } = useUser();

  useEffect(() => {
    const saved = savedName(role);
    // El creador usa por defecto el nombre de su cuenta; el negocio escribe el de su negocio.
    const fromAccount =
      role === "creador" ? user?.fullName || user?.username || "" : "";
    setName((current) => current || saved || fromAccount);
  }, [role, user]);

  return (
    <form
      className="sticker flex flex-col gap-3 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim())
          return setError(
            role === "negocio"
              ? "Escribe el nombre de tu negocio."
              : "Escribe tu nombre.",
          );
        saveSession(role, name);
        router.push(`/${role}`);
      }}
    >
      <h3 className="flex items-center gap-2 text-2xl font-bold">
        <span
          className={`h-3 w-3 rounded-full border-2 border-ink ${copy.dot}`}
          aria-hidden
        />
        {copy.title}
      </h3>
      <p className="text-ink-soft">{copy.text}</p>
      <div>
        <label className="label" htmlFor={`name-${role}`}>
          {copy.label}
        </label>
        <input
          id={`name-${role}`}
          className="field"
          value={name}
          maxLength={60}
          placeholder={copy.placeholder}
          autoComplete="off"
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          aria-invalid={!!error}
          aria-describedby={error ? `err-${role}` : undefined}
        />
        {error && (
          <p
            id={`err-${role}`}
            className="mt-1 text-sm font-semibold text-pink"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
      {isSignedIn ? (
        <button className={`btn ${copy.tone} mt-1`} type="submit">
          {copy.button}
        </button>
      ) : (
        <SignInFirst
          label={`Inicia sesión y ${copy.button.toLowerCase()}`}
          className={`btn ${copy.tone} mt-1`}
        />
      )}
    </form>
  );
}
