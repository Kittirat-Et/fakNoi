import Link from "next/link";
import { createClient } from "../../../src/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: snippets } = await supabase
    .from("snippets")
    .select("slug, title, description, updated_at")
    .order("updated_at", { ascending: false });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 sm:px-8 sm:py-16">
      <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium text-muted-foreground">Your workspace</p>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Snippets</h1>
        </div>
        {!!snippets?.length && (
          <Link
            className="inline-flex w-fit items-center rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="/snippets/new"
          >
            New snippet
          </Link>
        )}
      </header>
      {snippets?.length ? (
        <ul className="border-t border-border">
          {snippets.map((snippet) => (
            <li className="border-b border-border" key={snippet.slug}>
              <Link
                className="group flex min-w-0 flex-col gap-2 py-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring sm:py-6"
                href={`/snippets/${snippet.slug}`}
              >
                <h2 className="break-words text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {snippet.title}
                </h2>
                {snippet.description && (
                  <p className="max-w-3xl break-words text-sm leading-6 text-muted-foreground">
                    {snippet.description}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <section className="border-y border-border py-10 sm:py-14">
          <h2 className="text-2xl font-semibold tracking-tight">Your first snippet starts here</h2>
          <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
            Save a useful piece of code, then keep its versions and sharing in one place.
          </p>
          <Link
            className="mt-6 inline-flex rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition-colors hover:bg-[#793824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="/snippets/new"
          >
            Create your first snippet
          </Link>
        </section>
      )}
    </main>
  );
}
