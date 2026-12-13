"use client";

import { useState } from "react";
import { createClient } from "../../../src/lib/supabase/client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>
      <button
        className="mb-4 w-full rounded-md border px-4 py-2"
        onClick={async () => {
          await createClient().auth.signInWithOAuth({
            provider: "github",
            options: { redirectTo: `${location.origin}/auth/callback` },
          });
        }}
      >
        Continue with GitHub
      </button>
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
        className="space-y-3"
      >
        <label className="block">
          <span className="mb-1 block text-sm">Email</span>
          <input className="w-full rounded-md border px-3 py-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <button className="w-full rounded-md bg-black px-4 py-2 text-white" type="submit">Email sign-in link</button>
      </form>
      {message && <p role="status" className="mt-4">{message}</p>}
    </main>
  );
}
