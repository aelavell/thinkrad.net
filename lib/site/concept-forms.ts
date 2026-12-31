/*
 * The site's forms: "Book a consult" (intake), the Lab's waitlist and the Android beta sign-up.
 * Their wording and checks. Sending is in deliver.ts.
 */

export type ConceptFormKind = "consult" | "waitlist" | "android-beta";

export const CONCEPT_FORM_NAMES: Record<ConceptFormKind, string> = {
  consult: "Concept consult form",
  waitlist: "Concept waitlist form",
  "android-beta": "Concept Android beta form",
};

/** Field names. `_gotcha` is a hidden spam trap that people never see (not named like a real field, so browser autofill leaves it empty), and `started_at` records when the form was opened. */
export const conceptFields = {
  form: "form",
  firstName: "first_name",
  lastName: "last_name",
  email: "email",
  appleId: "apple_id",
  playEmail: "play_store_email",
  option: "option",
  building: "building",
  stage: "stage",
  timeline: "timeline",
  budget: "budget",
  consent: "consent",
  honeypot: "_gotcha",
  startedAt: "started_at",
} as const;

export const STAGES = [
  { value: "idea", label: "Idea" },
  { value: "prototype", label: "Prototype" },
  { value: "live", label: "Live app" },
] as const;

export const TIMELINES = [
  { value: "asap", label: "As soon as possible" },
  { value: "3-months", label: "In the next 3 months" },
  { value: "3-6-months", label: "In 3 to 6 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

/** Budget ranges, naming the currency (content/site.json concept.currency). */
export const BUDGETS = [
  { value: "under-10k", label: "Under $10,000" },
  { value: "10k-25k", label: "$10,000 to $25,000" },
  { value: "25k-50k", label: "$25,000 to $50,000" },
  { value: "50k-plus", label: "Over $50,000" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

/** The budget options as shown, naming the currency when the owner has confirmed one. */
export const budgetOptions = (currency?: string) => BUDGETS.map((b) => ({ value: b.value, label: currency && b.value !== "not-sure" ? `${b.label} ${currency}` : b.label }));

export const OPTIONS = [
  { value: "intro", label: "Free intro call (20-30 minutes)" },
  { value: "paid", label: "Technical audit or one-week prototype sprint (paid)" },
] as const;

export const BUILDING_MAX = 2000;

/**
 * The exact consent wording beside the waitlist's checkbox. It is stored with each sign-up, so
 * the record shows what the visitor agreed to (CASL: who is asking, how to reach them, and that
 * consent can be withdrawn).
 */
export function waitlistConsentText(business: string, email: string, address?: string) {
  return `Yes, ${business} may email me about Sky: waitlist updates and launch news. ${business}, ${address ?? "[mailing address]"}, ${email}. I can unsubscribe at any time.`;
}

/** The Android beta's consent wording, stored with each sign-up like the waitlist's. */
export function androidBetaConsentText(business: string, app: string, email: string, address?: string) {
  return `Yes, ${business} may email me about ${app} for Android: beta invites, updates and launch news. ${business}, ${address ?? "[mailing address]"}, ${email}. I can unsubscribe at any time.`;
}

export type ConsultInput = { firstName: string; lastName: string; email: string; option: string; building: string; stage: string; timeline: string; budget: string };
export type WaitlistInput = { firstName: string; lastName: string; email: string; appleId: string; consent: boolean };
export type AndroidBetaInput = { firstName: string; lastName: string; playEmail: string; email: string; consent: boolean };
export type ConsultErrors = Partial<Record<"firstName" | "lastName" | "email" | "option" | "building" | "stage" | "timeline" | "budget", string>>;
export type WaitlistErrors = Partial<Record<"firstName" | "lastName" | "email" | "appleId" | "consent", string>>;
export type AndroidBetaErrors = Partial<Record<"firstName" | "lastName" | "playEmail" | "email" | "consent", string>>;

const get = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const has = (list: readonly { value: string }[], v: string) => list.some((o) => o.value === v);

/** First and last name, shared by all the forms. */
function readNames(formData: FormData) {
  return {
    firstName: get(formData, conceptFields.firstName).replace(/\s+/g, " "),
    lastName: get(formData, conceptFields.lastName).replace(/\s+/g, " "),
  };
}

function nameErrors(input: { firstName: string; lastName: string }) {
  const errors: Partial<Record<"firstName" | "lastName", string>> = {};
  if (!input.firstName) errors.firstName = "Enter your first name.";
  else if (input.firstName.length > 60) errors.firstName = "Use 60 characters or fewer.";
  if (!input.lastName) errors.lastName = "Enter your last name.";
  else if (input.lastName.length > 60) errors.lastName = "Use 60 characters or fewer.";
  return errors;
}

export function readConsult(formData: FormData): ConsultInput {
  return {
    ...readNames(formData),
    email: get(formData, conceptFields.email).toLowerCase(),
    option: get(formData, conceptFields.option),
    building: get(formData, conceptFields.building).replace(/\r\n/g, "\n"),
    stage: get(formData, conceptFields.stage),
    timeline: get(formData, conceptFields.timeline),
    budget: get(formData, conceptFields.budget),
  };
}

export function readWaitlist(formData: FormData): WaitlistInput {
  return {
    ...readNames(formData),
    email: get(formData, conceptFields.email).toLowerCase(),
    appleId: get(formData, conceptFields.appleId).toLowerCase(),
    consent: formData.get(conceptFields.consent) === "yes",
  };
}

export function readAndroidBeta(formData: FormData): AndroidBetaInput {
  return {
    ...readNames(formData),
    playEmail: get(formData, conceptFields.playEmail).toLowerCase(),
    email: get(formData, conceptFields.email).toLowerCase(),
    consent: formData.get(conceptFields.consent) === "yes",
  };
}

function emailError(email: string) {
  if (!email) return "Enter your email address.";
  if (email.length > 254 || !EMAIL.test(email)) return "Enter an email address like name@example.com.";
  return undefined;
}

export function validateConsult(input: ConsultInput): ConsultErrors {
  const errors: ConsultErrors = nameErrors(input);
  const email = emailError(input.email);
  if (email) errors.email = email;
  if (!has(OPTIONS, input.option)) errors.option = "Choose the intro call or the paid option.";
  if (!input.building) errors.building = "Tell us a little about what you're building.";
  else if (input.building.length > BUILDING_MAX) errors.building = `Keep this under ${BUILDING_MAX.toLocaleString("en-CA")} characters.`;
  if (!has(STAGES, input.stage)) errors.stage = "Choose the stage your project is at.";
  if (!has(TIMELINES, input.timeline)) errors.timeline = "Choose a timeline.";
  if (!has(BUDGETS, input.budget)) errors.budget = "Choose a budget range, or Not sure yet.";
  return errors;
}

export function validateWaitlist(input: WaitlistInput): WaitlistErrors {
  const errors: WaitlistErrors = nameErrors(input);
  const email = emailError(input.email);
  if (email) errors.email = email;
  // Optional; TestFlight invites go to an email address, so a filled-in one has to be an email.
  if (input.appleId && emailError(input.appleId)) errors.appleId = "Enter an Apple ID email like name@example.com, or leave it empty.";
  if (!input.consent) errors.consent = "Tick the box so we can email you about Sky. Without it, we can't add you to the waitlist.";
  return errors;
}

export function validateAndroidBeta(input: AndroidBetaInput): AndroidBetaErrors {
  const errors: AndroidBetaErrors = nameErrors(input);
  const playEmail = emailError(input.playEmail);
  if (playEmail) errors.playEmail = input.playEmail ? playEmail : "Enter the email address you use for the Play Store.";
  // Optional; without it, the Play Store email is the contact address too.
  if (input.email && emailError(input.email)) errors.email = "Enter an email address like name@example.com, or leave it empty.";
  if (!input.consent) errors.consent = "Tick the box so we can email you about the beta. Without it, we can't sign you up.";
  return errors;
}

export const labelOf = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? v;
