import { z } from 'zod';

/**
 * Client-side form validation schemas. These mirror the backend's rules so
 * users get instant feedback; the backend re-validates every request as the
 * authoritative check (never trust the client).
 */
export const createTicketFormSchema = z.object({
  requesterName: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters)')
    .max(100, 'Name is too long'),
  requesterEmail: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(255),
  subject: z
    .string()
    .trim()
    .min(5, 'Subject must be at least 5 characters')
    .max(150, 'Subject must be at most 150 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Please describe the issue (at least 10 characters)')
    .max(5000, 'Description is too long'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
});

export type CreateTicketFormValues = z.infer<typeof createTicketFormSchema>;

export const responseFormSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, 'Please enter an author name')
    .max(100, 'Name is too long'),
  message: z
    .string()
    .trim()
    .min(2, 'Message cannot be empty')
    .max(5000, 'Message is too long'),
});

export type ResponseFormValues = z.infer<typeof responseFormSchema>;
