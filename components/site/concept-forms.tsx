"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CheckboxField, SelectField, TextareaField, TextField } from "@/components/ui/form";
import {
  androidBetaConsentText,
  budgetOptions,
  BUILDING_MAX,
  conceptFields as F,
  labelOf,
  OPTIONS,
  readAndroidBeta,
  readConsult,
  readWaitlist,
  STAGES,
  TIMELINES,
  validateAndroidBeta,
  validateConsult,
  validateWaitlist,
  waitlistConsentText,
  type AndroidBetaErrors,
  type AndroidBetaInput,
  type ConsultErrors,
  type ConsultInput,
  type WaitlistErrors,
  type WaitlistInput,
} from "@/lib/site/concept-forms";
import { deliver, type Delivery } from "@/lib/site/deliver";

type FormState<V, E> =
  | { status: "idle" }
  | { status: "sent"; via: Delivery }
  | { status: "invalid"; values: V; errors: E }
  | { status: "error"; values: V; message: string };

/**
 * Runs a form in the browser: checks it, then sends it with deliver() (the FORM_ENDPOINT, or the
 * visitor's email app when none is set). A bot that fills the hidden field gets "sent" and nothing goes.
 */
function useSubmit<V, E extends object>(read: (fd: FormData) => V, validate: (v: V) => E, send: (v: V) => Promise<Delivery>) {
  const [state, setState] = useState<FormState<V, E>>({ status: "idle" });
  const [pending, setPending] = useState(false);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values = read(fd);
    if (String(fd.get(F.honeypot) ?? "")) return setState({ status: "sent", via: { kind: "endpoint" } });
    const errors = validate(values);
    if (Object.keys(errors).length) return setState({ status: "invalid", values, errors });
    setPending(true);
    try {
      setState({ status: "sent", via: await send(values) });
    } catch {
      setState({ status: "error", values, message: "Something went wrong, and nothing was sent. Please try again, or email directly." });
    } finally {
      setPending(false);
    }
  }
  return { state, pending, onSubmit };
}

/** After sending through the visitor's email app: what to do next, and a link in case it didn't open. */
function MailtoNote({ via }: { via: Delivery }) {
  if (via.kind !== "mailto") return null;
  return (
    <p className="text-small">
      Your email app should have opened with everything filled in: press Send there to finish. If it didn&apos;t open,{" "}
      <a href={via.href} className="font-semibold text-accent-text underline underline-offset-4">
        open the email again
      </a>
      .
    </p>
  );
}

/** Spam traps (same as the website check form): a hidden field bots fill in, and when the form was opened. */
function Traps({ prefix }: { prefix: string }) {
  const started = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);
  return (
    <>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        {/* Named and labelled so browser autofill doesn't recognise it: a filled trap means a robot. */}
        <label htmlFor={`${prefix}-gotcha`}>Leave this empty</label>
        <input id={`${prefix}-gotcha`} type="text" name={F.honeypot} tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
      </div>
      <input ref={started} type="hidden" name={F.startedAt} defaultValue="" />
    </>
  );
}

/** First and last name, side by side on wider screens; both required. */
function NameFields({
  values,
  errors,
}: {
  values?: { firstName: string; lastName: string };
  errors: { firstName?: string; lastName?: string };
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField
        label="First name"
        name={F.firstName}
        autoComplete="given-name"
        required
        maxLength={60}
        defaultValue={values?.firstName}
        error={errors.firstName}
      />
      <TextField
        label="Last name"
        name={F.lastName}
        autoComplete="family-name"
        required
        maxLength={60}
        defaultValue={values?.lastName}
        error={errors.lastName}
      />
    </div>
  );
}

/** Focus the thank-you heading once sent, or the first field with a problem. */
function useFocusAfter(status: string) {
  const done = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (status === "sent") done.current?.focus();
    if (status === "invalid") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [status]);
  return { done, form };
}

function Problems({ count, message }: { count: number; message?: string }) {
  if (message)
    return (
      <p role="alert" className="rounded-control bg-danger-soft p-4 text-small font-semibold text-danger">
        {message}
      </p>
    );
  if (!count) return null;
  return (
    <p role="alert" className="sr-only">
      Please fix the {count === 1 ? "field" : "fields"} marked below.
    </p>
  );
}

const options = (list: readonly { value: string; label: string }[]) => (
  <>
    <option value="">Choose one</option>
    {list.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </>
);

/** "Book a consult": the intake form. */
export function ConsultForm({ business, deliverTo, currency }: { business: string; deliverTo: string; currency?: string }) {
  const { state, pending, onSubmit } = useSubmit<ConsultInput, ConsultErrors>(readConsult, validateConsult, (v) =>
    deliver({
      form: "consult",
      to: deliverTo,
      subject: `Consult request from ${v.firstName} ${v.lastName}`,
      replyTo: v.email,
      fields: [
        ["First name", v.firstName],
        ["Last name", v.lastName],
        ["Email", v.email],
        ["Wants", labelOf(OPTIONS, v.option)],
        ["Building", v.building],
        ["Stage", labelOf(STAGES, v.stage)],
        ["Timeline", labelOf(TIMELINES, v.timeline)],
        ["Budget", labelOf(budgetOptions(currency), v.budget)],
      ],
    }),
  );
  const { done, form } = useFocusAfter(state.status);

  if (state.status === "sent") {
    return (
      <div role="status" className="grid gap-4">
        <h3 ref={done} tabIndex={-1} className="px text-small text-cyan outline-none">
          {state.via.kind === "mailto" ? "Almost there" : "Request received"}
        </h3>
        <MailtoNote via={state.via} />
        <p>{business} will read about your project and reply by email to set up a time.</p>
      </div>
    );
  }
  const values = state.status === "idle" ? undefined : state.values;
  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form ref={form} onSubmit={onSubmit} className="grid gap-5" noValidate>
      <Problems count={Object.keys(errors).length} message={state.status === "error" ? state.message : undefined} />
      <NameFields values={values} errors={errors} />
      <TextField
        label="Email address"
        name={F.email}
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        maxLength={254}
        defaultValue={values?.email}
        error={errors.email}
      />
      <SelectField label="What would you like?" name={F.option} required defaultValue={values?.option ?? ""} error={errors.option}>
        {options(OPTIONS)}
      </SelectField>
      <TextareaField
        label="What are you building?"
        name={F.building}
        required
        rows={4}
        maxLength={BUILDING_MAX}
        hint="A few sentences is plenty: the idea, who it's for, and what's in the way."
        defaultValue={values?.building}
        error={errors.building}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField label="Stage" name={F.stage} required defaultValue={values?.stage ?? ""} error={errors.stage}>
          {options(STAGES)}
        </SelectField>
        <SelectField label="Timeline" name={F.timeline} required defaultValue={values?.timeline ?? ""} error={errors.timeline}>
          {options(TIMELINES)}
        </SelectField>
        <SelectField label="Budget range" name={F.budget} required defaultValue={values?.budget ?? ""} error={errors.budget}>
          {options(budgetOptions(currency))}
        </SelectField>
      </div>
      <Traps prefix="consult" />
      <Button type="submit" block loading={pending}>
        Send consult request
      </Button>
    </form>
  );
}

/** The Lab's waitlist: email and an unticked consent box. The exact wording is stored with each sign-up. */
export function WaitlistForm({ business, contact, project, address }: { business: string; contact: string; project: string; address?: string }) {
  const consentText = waitlistConsentText(business, contact, address);
  const { state, pending, onSubmit } = useSubmit<WaitlistInput, WaitlistErrors>(readWaitlist, validateWaitlist, (v) =>
    deliver({
      form: "waitlist",
      to: contact,
      subject: `${project} waitlist sign-up from ${v.firstName} ${v.lastName}`,
      replyTo: v.email,
      // The consent record: what was ticked, the exact wording shown, which form, and when.
      fields: [
        ["First name", v.firstName],
        ["Last name", v.lastName],
        ["Email", v.email],
        ...(v.appleId ? [["Apple ID email", v.appleId] as [string, string]] : []),
        ["Consent", "Yes (box ticked)"],
        ["Consent wording", consentText],
        ["Consent form", `${project} waitlist, ${typeof location === "undefined" ? "" : location.href}`],
        ["Consent time", new Date().toISOString()],
      ],
    }),
  );
  const { done, form } = useFocusAfter(state.status);

  if (state.status === "sent") {
    return (
      <div role="status" className="grid gap-4">
        <h3 ref={done} tabIndex={-1} className="px text-small text-cyan outline-none">
          {state.via.kind === "mailto" ? "Almost there" : "You're on the list"}
        </h3>
        <MailtoNote via={state.via} />
        <p>{business} will email you when {project} is ready to try.</p>
      </div>
    );
  }
  const values = state.status === "idle" ? undefined : state.values;
  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form ref={form} onSubmit={onSubmit} className="grid gap-4" noValidate>
      <Problems count={Object.keys(errors).length} message={state.status === "error" ? state.message : undefined} />
      <NameFields values={values} errors={errors} />
      <TextField
        label="Contact email address"
        name={F.email}
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        maxLength={254}
        defaultValue={values?.email}
        error={errors.email}
      />
      <TextField
        label="Apple ID email (Optional - for Apple TestFlight alpha access)"
        name={F.appleId}
        type="email"
        autoComplete="off"
        inputMode="email"
        maxLength={254}
        defaultValue={values?.appleId}
        error={errors.appleId}
      />
      <CheckboxField
        name={F.consent}
        value="yes"
        defaultChecked={values?.consent ?? false}
        label={consentText}
        error={errors.consent}
      />
      <Traps prefix="waitlist" />
      <Button type="submit" block loading={pending}>
        Join the {project} waitlist
      </Button>
    </form>
  );
}

/** An app's Android beta: names, the Play Store email (it gets beta access), an optional contact email and an unticked consent box. */
export function AndroidBetaForm({ business, contact, app, address }: { business: string; contact: string; app: string; address?: string }) {
  const consentText = androidBetaConsentText(business, app, contact, address);
  const { state, pending, onSubmit } = useSubmit<AndroidBetaInput, AndroidBetaErrors>(readAndroidBeta, validateAndroidBeta, (v) =>
    deliver({
      form: "android-beta",
      to: contact,
      subject: `${app} Android beta sign-up from ${v.firstName} ${v.lastName}`,
      replyTo: v.email || v.playEmail,
      // The consent record: what was ticked, the exact wording shown, which form, and when.
      fields: [
        ["First name", v.firstName],
        ["Last name", v.lastName],
        ["Play Store email", v.playEmail],
        ...(v.email ? [["Contact email", v.email] as [string, string]] : []),
        ["Consent", "Yes (box ticked)"],
        ["Consent wording", consentText],
        ["Consent form", `${app} Android beta, ${location.href}`],
        ["Consent time", new Date().toISOString()],
      ],
    }),
  );
  const { done, form } = useFocusAfter(state.status);

  if (state.status === "sent") {
    return (
      <div role="status" className="grid gap-4">
        <h2 ref={done} tabIndex={-1} className="px scroll-mt-28 text-small text-cyan outline-none">
          {state.via.kind === "mailto" ? "Almost there" : "You're signed up"}
        </h2>
        <MailtoNote via={state.via} />
        <p>{business} will contact you shortly with Google Play {app} Beta access.</p>
      </div>
    );
  }
  const values = state.status === "idle" ? undefined : state.values;
  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form ref={form} onSubmit={onSubmit} className="grid gap-5" noValidate>
      <h2 className="px text-small text-cyan">Join the beta</h2>
      <Problems count={Object.keys(errors).length} message={state.status === "error" ? state.message : undefined} />
      <NameFields values={values} errors={errors} />
      <TextField
        label="Play Store email address"
        name={F.playEmail}
        type="email"
        autoComplete="off"
        inputMode="email"
        required
        maxLength={254}
        hint="The Google account you use in the Play Store on your Android phone. We use it to give you access to the beta."
        defaultValue={values?.playEmail}
        error={errors.playEmail}
      />
      <TextField
        label="Contact email address"
        name={F.email}
        type="email"
        autoComplete="email"
        inputMode="email"
        optional
        maxLength={254}
        hint="Only if you'd like us to write to a different address. Otherwise we'll use your Play Store email."
        defaultValue={values?.email}
        error={errors.email}
      />
      <CheckboxField name={F.consent} value="yes" defaultChecked={values?.consent ?? false} label={consentText} error={errors.consent} />
      <Traps prefix="android-beta" />
      <Button type="submit" block loading={pending}>
        Join the Android beta
      </Button>
    </form>
  );
}
