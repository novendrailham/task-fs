import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CreateTicketForm } from "@/components/tickets/CreateTicketForm";

export const metadata = {
  title: "New ticket — Support Desk",
};

export default function NewTicketPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <ArrowLeft className="size-4" />
        Back to tickets
      </Link>

      <div className="mt-3">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Create a ticket</h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          Tell us what is going on and our team will help you out.
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
        <CreateTicketForm />
      </div>
    </div>
  );
}
