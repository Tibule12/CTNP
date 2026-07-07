import QueuePublicClient from "./queue-public-client";

export function generateStaticParams() {
  return [{ queueId: "student-financial-aid" }];
}

export default async function QueuePage({
  params,
}: {
  params: Promise<{ queueId: string }>;
}) {
  const { queueId } = await params;
  return <QueuePublicClient queueId={queueId} />;
}
