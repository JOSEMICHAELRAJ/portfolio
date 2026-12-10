"use client";

import { useState } from "react";
import { contactEndpoint, profile } from "@/content/portfolio";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * Posts to NEXT_PUBLIC_CONTACT_ENDPOINT (e.g. a Formspree URL) if set.
 * Without one, it opens the visitor's email app with the message pre-filled.
 */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");

    if (!contactEndpoint) {
      const body = `${message}\n\nFrom ${name} (${email})`;
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
        `Portfolio message from ${name}`,
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(contactEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const field =
    "w-full rounded border-2 border-line bg-transparent px-3 py-2 outline-none transition focus:border-accent";

  if (status === "sent") {
    return (
      <p className="font-hand text-3xl text-accent" role="status">
        ✓ Message sent. Thank you, I&apos;ll reply soon!
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-pencil">
          Name
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="block text-sm text-pencil">
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>
      <label className="block text-sm text-pencil">
        Message
        <textarea name="message" required rows={5} className={field} />
      </label>
      <button
        disabled={status === "sending"}
        className="rounded-full border-2 border-ink bg-accent px-6 py-2.5 font-semibold text-paper transition hover:scale-105 disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      {status === "error" && (
        <p role="alert" className="text-red-500">
          Couldn&apos;t send. Please email me directly at {profile.email}.
        </p>
      )}
    </form>
  );
}
