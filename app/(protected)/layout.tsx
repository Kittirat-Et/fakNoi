import { redirect } from "next/navigation";
import { createClient } from "../../src/lib/supabase/server";
import { AppHeader } from "../../src/components/shell/app-header";

export const instant = false;

export default async function ProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth/sign-in");

  const { data: teams } = await supabase
    .from("teams")
    .select("name, slug")
    .order("name", { ascending: true });

  const userLabel =
    data.user.email ??
    (typeof data.user.user_metadata?.user_name === "string"
      ? data.user.user_metadata.user_name
      : "Account");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <AppHeader userLabel={userLabel} teams={teams ?? []} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
