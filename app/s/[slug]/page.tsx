import { PublicSnippet } from "../../../src/components/share/public-snippet";

export const instant = false;

export default async function PublicSnippetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PublicSnippet slug={slug} />;
}
