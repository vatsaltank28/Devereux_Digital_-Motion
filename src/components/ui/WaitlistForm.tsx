"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "open" | "sending" | "done";

/** "Join the waitlist" button that expands into a name + email form, then a confirmation. */
export function WaitlistForm({ list }: { list: "Careers" | "Partners" }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setStatus("sending");
    try {
      // Netlify Forms, detected via public/__forms.html (same approach as the contact form).
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(form as unknown as Record<string, string>).toString(),
      });
      if (res.ok) {
        setStatus("done");
        return;
      }
      setError("We couldn’t add you just now. Please try again shortly.");
    } catch {
      setError("Network error. Please try again.");
    }
    setStatus("open");
  }

  if (status === "done") {
    return (
      <div role="status" className="mx-auto w-full max-w-[26rem] rounded-2xl border border-white/15 p-6">
        <p className="text-3xl" aria-hidden="true">🎉</p>
        <p className="mt-2 text-xl font-semibold">Congratulations, you’re on the waitlist!</p>
        <p className="mt-2 text-sm text-subtle">We’ll be in touch as soon as there’s news.</p>
      </div>
    );
  }

  if (status === "idle") {
    return (
      <button type="button" className="btn btn-primary" onClick={() => setStatus("open")}>
        Join the waitlist
      </button>
    );
  }

  const field = "rounded-xl border border-white/15 bg-transparent px-4 py-3 text-base outline-none focus:border-[#3b6cff]";
  return (
    <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-[26rem] flex-col gap-3 text-left">
      <label className="flex flex-col gap-1 text-sm">
        Name
        <input name="name" required minLength={2} maxLength={100} autoComplete="name" autoFocus className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </label>
      <input type="hidden" name="form-name" value="waitlist" />
      <input type="hidden" name="list" value={list} />
      <input name="bot-field" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button type="submit" className="btn btn-primary mt-1" disabled={status === "sending"}>
        {status === "sending" ? "Joining…" : "Join the waitlist"}
      </button>
    </form>
  );
}
