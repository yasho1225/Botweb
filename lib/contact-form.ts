type FormspreeResponse = { error?: string; errors?: { field?: string; message?: string }[] | Record<string, string | string[]> };

/** What each answer is called on the page. Formspree names the field and says "should be an email", so together they make a sentence. */
const names: Record<string, string> = { org: "Your organization’s name", contact: "Your name", email: "Your email address", message: "Your message" };

const FALLBACK = "We couldn’t send that just now. Your answers are still here, so you can try again in a moment.";

/** Quotes around the value are a common copy-paste slip in hosting dashboards. */
export function formspreeUrl() {
  return (process.env.NEXT_PUBLIC_FORMSPREE_URL ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
}

function readError(data: FormspreeResponse) {
  const list = Array.isArray(data.errors)
    ? data.errors.map((e) => [e?.field, e?.message] as const)
    : Object.entries(data.errors ?? {}).flatMap(([field, m]) => [m].flat().map((x) => [field, x] as const));
  const said = list.flatMap(([field, m]) => {
    if (typeof m !== "string" || !m) return [];
    const name = names[field ?? ""];
    return [`${name ? `${name} ${m}` : m}`.replace(/\.?$/, ".")];
  });
  return said.join(" ") || data.error || FALLBACK;
}

/** Returns an error message to show, or null when the request was accepted. */
export async function sendRequest(form: HTMLFormElement): Promise<string | null> {
  const url = formspreeUrl();
  if (!url) return "This form is not available right now.";
  const fd = new FormData(form);
  fd.set("_subject", `BotWeb project request: ${String(fd.get("org") ?? "").trim()}`);
  fd.set("_replyto", String(fd.get("email") ?? "").trim());
  // Never add _cc: repeating the notification address makes Formspree reject the message.
  try {
    const res = await fetch(url, { method: "POST", body: fd, headers: { Accept: "application/json" } });
    if (res.ok) return null;
    return readError((await res.json().catch(() => ({}))) as FormspreeResponse);
  } catch {
    return "We couldn’t connect just now. Your answers are still here, so check your connection and try again.";
  }
}
