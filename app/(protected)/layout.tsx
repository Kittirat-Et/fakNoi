import { Suspense } from "react";
import { createClient } from "../../src/lib/supabase/server";
import { AppHeader } from "../../src/components/shell/app-header";

export const instant = false;

async function ProtectedContent({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  const userLabel =
    data.user?.email ??
    (typeof data.user?.user_metadata?.user_name === "string"
      ? data.user.user_metadata.user_name
      : "Account");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <AppHeader userLabel={userLabel} />
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default function ProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-full flex-1 flex-col">
          <AppHeader userLabel="Account" />
          <div className="flex-1 px-4 py-8 text-sm text-muted-foreground">
            <p role="status">Loading code...</p>
          </div>
        </div>
      }
    >
      <ProtectedContent>{children}</ProtectedContent>
    </Suspense>
  );
}
