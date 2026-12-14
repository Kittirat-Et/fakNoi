"use client";

import { useState } from "react";
import { createClient } from "../../../src/lib/supabase/client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-1 items-center gap-10 px-6 py-12 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)] md:gap-16">
      <div className="max-w-lg">
        <p className="mb-4 text-sm font-medium text-muted-foreground">Your snippets, in reach</p>
        <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">Sign in</h1>
        <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
          Use GitHub or get a sign-in link by email to open your code workspace.
        </p>
      </div>
      <section className="w-full max-w-md border-t border-border pt-7 md:border-l md:border-t-0 md:pl-10 md:pt-0">
        <button
          className="w-full rounded-lg border border-border bg-card px-4 py-3 font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={async () => {
            await createClient().auth.signInWithOAuth({
              provider: "github",
              options: { redirectTo: `${location.origin}/auth/callback` },
            });
          }}
        >
          Continue with GitHub
        </button>
        <div className="my-6 flex items-center gap-4 text-sm text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>or use email</span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const supabase = createClient();
            const { error } = await supabase.auth.signInWithOtp({
              email,
              options: { emailRedirectTo: `${location.origin}/auth/callback` },
            });
            setMessage(error ? "Could not send sign-in link" : "Check your email");
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Email</span>
            <input
              className="w-full rounded-lg border border-input bg-card px-3 py-3 text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <button
            className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            type="submit"
          >
            Email sign-in link
          </button>
        </form>
        {message && (
          <p role="status" className="mt-5 border-l-2 border-primary bg-card px-4 py-3 text-sm text-foreground">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
