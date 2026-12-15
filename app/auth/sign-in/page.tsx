"use client";

import { useState } from "react";
import { Code2 } from "lucide-react";
import { createClient } from "../../../src/lib/supabase/client";
import { BackButton } from "../../../src/components/shell/back-button";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [existingAccount, setExistingAccount] = useState(false);
  const supabase = createClient();

  async function startGitHubSignIn() {
    const { data } = await supabase.auth.getUser();
    if (data.user?.is_anonymous) {
      const { error } = await supabase.auth.linkIdentity({
        provider: "github",
        options: { redirectTo: `${location.origin}/auth/callback` },
      });
      setMessage(error ? "Could not link GitHub account" : "Continue to GitHub to link your account");
      return;
    }

    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }

  async function startEmailSignIn() {
    if (existingAccount) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      });
      setMessage(error ? "Could not send sign-in link" : "Check your email");
      return;
    }

    const { data } = await supabase.auth.getUser();
    if (data.user?.is_anonymous) {
      const { error } = await supabase.auth.updateUser({ email });
      setMessage(error ? "Could not link email account" : "Check your email to confirm the account");
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    setMessage(error ? "Could not send sign-in link" : "Check your email");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-4">
        <BackButton fallbackHref="/" />
      </div>
      <section className="w-full rounded-lg border border-border bg-card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <Code2 className="h-5 w-5 text-primary" aria-hidden="true" />
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Sign in</h1>
        </div>

        <button
          type="button"
          className="mb-5 inline-flex h-10 w-full items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          onClick={startGitHubSignIn}
        >
          Continue with GitHub
        </button>

        <button
          type="button"
          className="mb-5 inline-flex h-10 w-full items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          onClick={async () => {
            await supabase.auth.signInWithOAuth({
              provider: "github",
              options: { redirectTo: `${location.origin}/auth/callback` },
            });
          }}
        >
          Sign in to existing account
        </button>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-card px-2 text-muted-foreground">or with email</span>
          </div>
        </div>

        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await startEmailSignIn();
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Email</span>
            <input
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <button
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            type="submit"
          >
            {existingAccount ? "Existing account email link" : "Email sign-in link"}
          </button>
          <button
            type="button"
            className="text-sm text-muted-foreground underline"
            onClick={() => setExistingAccount((value) => !value)}
          >
            {existingAccount ? "Link this account instead" : "Sign in to existing account"}
          </button>
        </form>

        {message && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
