/**
 * Sends a form. With FORM_ENDPOINT set at build time (see README.md), it POSTs the fields as JSON
 * to that address (Formspree, Basin, a Supabase or Cloudflare function...). Without it, it opens
 * the visitor's email app with a message to the site owner, everything filled in.
 */
export type Delivery = { kind: "endpoint" } | { kind: "mailto"; href: string };

export type Outgoing = {
  /** "consult", "waitlist" or "android-beta" */
  form: string;
  /** Where the mailto: fallback sends it. */
  to: string;
  subject: string;
  /** The visitor's email, so a reply goes to them. */
  replyTo: string;
  fields: [label: string, value: string][];
};

const ENDPOINT = process.env.FORM_ENDPOINT ?? "";

export function mailtoHref({ to, subject, fields }: Outgoing) {
  const body = fields.map(([k, v]) => `${k}: ${v}`).join("\n\n");
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function deliver(out: Outgoing): Promise<Delivery> {
  if (!ENDPOINT) {
    const href = mailtoHref(out);
    window.location.href = href;
    return { kind: "mailto", href };
  }
  const payload: Record<string, string> = { form: out.form, _subject: out.subject, _replyto: out.replyTo };
  for (const [k, v] of out.fields) payload[k] = v;
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Form endpoint answered ${res.status}`);
  return { kind: "endpoint" };
}
