import type { Resend } from "resend";
import type { SignupSource } from "@/lib/signup-source";

export type WaitlistType = "academy" | "supply";
export type FreebieKey = "gelx" | "pricing" | "ai" | "training";

/**
 * Sign-ups are Resend contacts, so the full list lives in the Resend
 * dashboard (Audience → Contacts): searchable, exportable as CSV, and ready to
 * email with a Broadcast, with unsubscribe handled by Resend.
 *
 * Each waitlist is a Resend segment ("Academy waitlist", "Supply waitlist"),
 * found by name and created on first use. The Resend plan allows only three
 * segments, so freebies are NOT segments: everyone who takes a freebie joins
 * the Academy waitlist, and the contact is labelled with contact properties
 * instead (Audience → Properties): which freebie they took (the date they took
 * it) and where they first came from.
 */
const SEGMENT_NAMES: Record<WaitlistType, string> = {
  academy: "Academy waitlist",
  supply: "Supply waitlist",
};

/** Contact property per freebie; the value is the date they took it (YYYY-MM-DD). */
const FREEBIE_PROPERTIES: Record<FreebieKey, string> = {
  gelx: "gelx_course",
  pricing: "pricing_calculator",
  ai: "ai_starter_pack",
  training: "live_training",
};
const CAME_FROM = "came_from";
const CAME_FROM_DETAIL = "came_from_detail";
const ALL_PROPERTIES = [...Object.values(FREEBIE_PROPERTIES), CAME_FROM, CAME_FROM_DETAIL];

// Warm serverless instances reuse these, saving lookups per sign-up.
const segmentIds = new Map<WaitlistType, string>();
let propertiesReady: Promise<void> | null = null;

async function getSegmentId(resend: Resend, type: WaitlistType): Promise<string> {
  const cached = segmentIds.get(type);
  if (cached) return cached;

  const name = SEGMENT_NAMES[type];
  const { data: list, error: listError } = await resend.segments.list();
  if (listError) throw new Error(`Listing Resend segments failed: ${listError.message}`);

  let id = list?.data.find((segment) => segment.name === name)?.id;
  if (!id) {
    const { data: created, error: createError } = await resend.segments.create({ name });
    if (createError || !created) {
      throw new Error(`Creating Resend segment "${name}" failed: ${createError?.message}`);
    }
    id = created.id;
  }

  segmentIds.set(type, id);
  return id;
}

/** Makes sure the label properties exist in Resend (created on first use). */
function ensureProperties(resend: Resend): Promise<void> {
  propertiesReady ??= (async () => {
    const { data, error } = await resend.contactProperties.list();
    if (error) throw new Error(`Listing Resend contact properties failed: ${error.message}`);
    const existing = new Set((data?.data ?? []).map((p) => p.key));
    for (const key of ALL_PROPERTIES) {
      if (existing.has(key)) continue;
      const { error: createError } = await resend.contactProperties.create({ key, type: "string" });
      if (createError) throw new Error(`Creating Resend contact property "${key}" failed: ${createError.message}`);
    }
  })().catch((err) => {
    propertiesReady = null;
    throw err;
  });
  return propertiesReady;
}

function today(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" }); // YYYY-MM-DD
}

/**
 * Adds (or re-adds) a sign-up to a waitlist segment, labelled with the
 * freebie they took and where they came from. "Came from" is first-touch: it
 * is only set on a contact that doesn't have one yet.
 *
 * The contact is looked up first because Resend's "create" doesn't fail for an
 * existing email: it quietly overwrites the contact, which would replace their
 * first "came from" with the latest one.
 *
 * If the labels can't be written (Resend down, plan limits), the person is
 * still added to the list without them; the error is reported via `onLabelError`.
 */
export async function addWaitlistContact(
  resend: Resend,
  signup: {
    email: string;
    name: string | null;
    lastName?: string | null;
    type: WaitlistType;
    freebie?: FreebieKey;
    /** Several freebies at once (the starter kit), labelled like `freebie`. */
    freebies?: FreebieKey[];
    source?: SignupSource | null;
  },
  onLabelError?: (err: unknown) => void
): Promise<void> {
  const segmentId = await getSegmentId(resend, signup.type);

  const freebieKeys = [...(signup.freebie ? [signup.freebie] : []), ...(signup.freebies ?? [])];
  const takenOn = today();
  const freebieLabel: Record<string, string> = Object.fromEntries(
    freebieKeys.map((key) => [FREEBIE_PROPERTIES[key], takenOn])
  );
  const sourceLabel: Record<string, string> = signup.source
    ? { [CAME_FROM]: signup.source.channel, ...(signup.source.detail ? { [CAME_FROM_DETAIL]: signup.source.detail } : {}) }
    : {};

  let labelsOk = Object.keys(freebieLabel).length + Object.keys(sourceLabel).length > 0;
  if (labelsOk) {
    try {
      await ensureProperties(resend);
    } catch (err) {
      labelsOk = false;
      onLabelError?.(err);
    }
  }

  const names = {
    ...(signup.name ? { firstName: signup.name } : {}),
    ...(signup.lastName ? { lastName: signup.lastName } : {}),
  };

  // Not found comes back as an error with no data; any other lookup failure
  // also falls through to create, so the person is still added.
  const { data: existing } = await resend.contacts.get({ email: signup.email });

  if (!existing) {
    const { error: createError } = await resend.contacts.create({
      email: signup.email,
      ...names,
      unsubscribed: false,
      segments: [{ id: segmentId }],
      ...(labelsOk ? { properties: { ...freebieLabel, ...sourceLabel } } : {}),
    });
    if (createError) throw new Error(`Adding Resend contact failed: ${createError.message}`);
    return;
  }

  // Already a contact (took another freebie, or signed up before): add them to
  // this segment, then add the new labels without touching where they first
  // came from. Signing up again re-subscribes someone who had unsubscribed.
  const { error: addError } = await resend.contacts.segments.add({ email: signup.email, segmentId });
  if (addError) throw new Error(`Adding contact to Resend segment failed: ${addError.message}`);

  // Resend returns every defined property, with value null when unset.
  const hasCameFrom = Boolean(existing.properties?.[CAME_FROM]?.value);
  const properties: Record<string, string> = labelsOk
    ? { ...freebieLabel, ...(hasCameFrom ? {} : sourceLabel) }
    : {};
  const { error: updateError } = await resend.contacts.update({
    email: signup.email,
    ...names,
    unsubscribed: false,
    ...(Object.keys(properties).length ? { properties } : {}),
  });
  if (updateError) onLabelError?.(new Error(`Updating Resend contact failed: ${updateError.message}`));
}
