import DisplayClient from "./display-client";

export function generateStaticParams() {
  return [{ queueId: "home-affairs-civic-services" }];
}

export default async function DisplayPage({
  params,
}: {
  params: Promise<{ queueId: string }>;
}) {
  const { queueId } = await params;
  return <DisplayClient queueId={queueId} />;
}
