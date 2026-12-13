import Link from "next/link";
import { createClient } from "../../../src/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: snippets } = await supabase
    .from("snippets")
    .select("slug, title, description, updated_at")
    .order("updated_at", { ascending: false });

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Snippets</h1>
        <Link className="rounded-md bg-black px-4 py-2 text-white" href="/snippets/new">New snippet</Link>
      </div>
      {!snippets?.length && <p>No snippets yet.</p>}
      <div className="grid gap-3">
        {snippets?.map((snippet) => (
          <Link className="rounded-md border p-4" href={`/snippets/${snippet.slug}`} key={snippet.slug}>
            <h2 className="font-semibold">{snippet.title}</h2>
            {snippet.description && <p className="mt-1 text-sm text-zinc-600">{snippet.description}</p>}
          </Link>
        ))}
      </div>
    </main>
  );
}
