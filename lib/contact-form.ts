type FormspreeResponse = { error?: string; errors?: { message?: string }[] | Record<string, string | string[]> };

const FALLBACK = "We couldn’t send that just now. Your answers are still here, so you can try again in a moment.";

/** Quotes around the value are a common copy-paste slip in hosting dashboards. */
export function formspreeUrl() {
  return (process.env.NEXT_PUBLIC_FORMSPREE_URL ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
}

function readError(data: FormspreeResponse) {
  if (data.error) return data.error;
  const list = Array.isArray(data.errors)
    ? data.errors.map((e) => e?.message)
    : Object.values(data.errors ?? {}).flat();
  return list.filter((m): m is string => typeof m === "string" && m.length > 0).join(" ") || FALLBACK;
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
