"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Brand } from "@/components/ui";
import { messageOf, request } from "@/lib/request";

type Field = { name: string; label: string; hint?: string } & Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "autoComplete" | "inputMode" | "maxLength" | "placeholder"
>;

export default function SignIn({
  action,
  children,
  fields,
  footer,
  next,
  onDone,
  other,
  title,
}: {
  action: string;
  children: ReactNode;
  fields: Field[];
  footer?: ReactNode;
  /** Where to go afterwards. Leave out when the page handles it with onDone. */
  next?: string;
  onDone?: () => void;
  other?: { href: string; label: string };
  title: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setLoading(true);
    try {
      await request(action, "POST", values);
      onDone?.();
      if (next) router.replace(next);
    } catch (reason) {
      setError(messageOf(reason));
      setLoading(false);
    }
  };

  return (
    <main className="entry">
      <header className="entry-bar"><Brand />{other && <Link className="link" href={other.href}>{other.label}</Link>}</header>
      <form className="entry-card" onSubmit={submit}>
        <h1>{title}</h1>
        <p>{children}</p>
        {fields.map(({ hint, label, name, ...input }, index) => (
          <div className="field" key={name}>
            <label htmlFor={name}>{label}</label>
            <input autoFocus={index === 0} className="input" id={name} name={name} required {...input} />
            {hint && <small>{hint}</small>}
          </div>
        ))}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-large btn-wide" disabled={loading} type="submit">{loading ? "Signing in…" : "Sign in"}</button>
        {footer && <p className="hint">{footer}</p>}
      </form>
    </main>
  );
}
