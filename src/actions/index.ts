import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
import { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } from 'astro:env/server';

// Contact form → email, through Resend's HTTP API (no SDK needed).
// Needs RESEND_API_KEY. Optional: CONTACT_TO (defaults to the site email)
// and CONTACT_FROM (a sender on a domain verified in Resend).
const TOPICS = {
  hiring: 'A role',
  project: 'A project',
  other: 'Something else',
} as const;

// Empty form fields arrive as null; treat them as empty text so the
// field's own message shows instead of a type error.
const text = <T extends z.ZodType>(schema: T) => z.preprocess((v) => v ?? '', schema);

export const server = {
  contact: defineAction({
    accept: 'form',
    input: z.object({
      name: text(z.string().trim().min(1, 'Add your name.').max(120)),
      email: text(z.email('That email doesn’t look right. Check it and try again.')),
      topic: z.enum(['hiring', 'project', 'other']).default('other'),
      message: text(
        z
          .string()
          .trim()
          .min(10, 'Add a little more detail, at least a sentence.')
          .max(5000, 'Keep it under 5,000 characters.'),
      ),
      // Honeypot: people never see this field, bots fill it in.
      website: z.string().nullish(),
    }),
    handler: async ({ name, email, topic, message, website }) => {
      if (website) return { sent: true }; // quietly drop bots

      const key = RESEND_API_KEY;
      if (!key) {
        throw new ActionError({
          code: 'SERVICE_UNAVAILABLE',
          message: 'The form isn’t connected yet. Please email me directly instead.',
        });
      }

      const to = CONTACT_TO || 'dev@babatundetaiwo.com';
      const from = CONTACT_FROM || 'Portfolio <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to,
          reply_to: email,
          subject: `${TOPICS[topic]}: message from ${name}`,
          text: `${message}\n\n— ${name} <${email}>\nSent from babatundetaiwo.com/contact`,
        }),
      });

      if (!res.ok) {
        console.error('Resend error', res.status, await res.text().catch(() => ''));
        throw new ActionError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Your message didn’t send. Please try again, or email me directly.',
        });
      }
      return { sent: true };
    },
  }),
};
