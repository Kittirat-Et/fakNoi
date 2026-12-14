import { BackButton } from "../../../../src/components/shell/back-button";
import { InviteAcceptCard } from "../../../../src/components/teams/invite-accept-card";

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <InviteAcceptCard token={token ?? ""} />
    </main>
  );
}
