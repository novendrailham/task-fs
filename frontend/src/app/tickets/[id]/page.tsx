import { notFound } from "next/navigation";
import { TicketDetail } from "@/components/tickets/TicketDetail";

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticketId = Number(id);

  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    notFound();
  }

  return <TicketDetail ticketId={ticketId} />;
}
