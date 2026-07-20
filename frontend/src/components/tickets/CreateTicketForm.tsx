"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { api, ApiError } from "@/lib/api";
import { PRIORITY_META, PRIORITY_ORDER } from "@/lib/constants";
import { createTicketFormSchema, type CreateTicketFormValues } from "@/lib/validation";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 disabled:bg-slate-50";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-rose-600">{message}</p>;
}

export function CreateTicketForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketFormValues>({
    resolver: zodResolver(createTicketFormSchema),
    defaultValues: {
      requesterName: "",
      requesterEmail: "",
      subject: "",
      description: "",
      priority: "MEDIUM",
    },
  });

  async function onSubmit(values: CreateTicketFormValues) {
    setServerError(null);
    try {
      const ticket = await api.createTicket(values);
      router.push(`/tickets/${ticket.id}`);
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong while creating the ticket. Please try again.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="requesterName" className="text-sm font-medium text-slate-700">
            Your name
          </label>
          <input
            id="requesterName"
            className={inputClass}
            aria-invalid={Boolean(errors.requesterName)}
            {...register("requesterName")}
          />
          <FieldError message={errors.requesterName?.message} />
        </div>

        <div>
          <label htmlFor="requesterEmail" className="text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="requesterEmail"
            type="email"
            className={inputClass}
            aria-invalid={Boolean(errors.requesterEmail)}
            {...register("requesterEmail")}
          />
          <FieldError message={errors.requesterEmail?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="text-sm font-medium text-slate-700">
          Subject
        </label>
        <input
          id="subject"
          className={inputClass}
          placeholder="Short summary of the issue"
          aria-invalid={Boolean(errors.subject)}
          {...register("subject")}
        />
        <FieldError message={errors.subject?.message} />
      </div>

      <div>
        <label htmlFor="priority" className="text-sm font-medium text-slate-700">
          Priority
        </label>
        <select id="priority" className={inputClass} {...register("priority")}>
          {PRIORITY_ORDER.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_META[p].label}
            </option>
          ))}
        </select>
        <FieldError message={errors.priority?.message} />
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          rows={6}
          className={inputClass}
          placeholder="Describe what happened, what you expected, and any steps to reproduce."
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? "Creating…" : "Create ticket"}
        </Button>
      </div>
    </form>
  );
}
