import { flyersConfigured } from './shows-flyers.mjs';
const categories = {
  idea: "Idea",
  correction: "Listing correction",
  cancellation: "Cancellation report",
  "missing-event": "Missing event",
  bug: "Bug report"
};
const TURNSTILE_ACTION = "shows_feedback";
const REVIEW_SITEKEY = "1x00000000000000000000AA";
const REVIEW_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";
const EVENT_ID = /^[A-Za-z0-9_.:-]{1,240}$/;
const responseHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};
function json(value, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: responseHeaders });
}
function configured(env) {
  return Boolean(env.SHOWS_FEEDBACK_GITHUB_TOKEN &&
  env.SHOWS_FEEDBACK_TURNSTILE_SECRET && /^[A-Za-z0-9_-]{10,100}$/.test(env.SHOWS_FEEDBACK_TURNSTILE_SITEKEY ?? ""));
}
function quote(value) {
  // Public reports are untrusted text, not Markdown/HTML attachments.
  // Prevent image embeds and mentions in GitHub's Markdown rendering.
  return value.replace(/@/g, "＠").replace(/[\\!\[\]<>`]/g, "\\$&")
    .split("\n").map(line => "> " + line).join("\n");
}

export async function handleFeedback(request, env, { review = false } = {}) {
  const url = new URL(request.url);
  const allowed = review || (url.protocol === "https:" && url.hostname === (env.SHOWS_FEEDBACK_HOSTNAME || "shows.city"));
  const enabled = allowed && (review || configured(env));
  if (url.pathname === "/api/shows/feedback/config" && request.method === "GET") {
    if (review) return json({ enabled, preview: true, sitekey: REVIEW_SITEKEY });
    return json({ enabled, ...(enabled ? { sitekey: env.SHOWS_FEEDBACK_TURNSTILE_SITEKEY, ...(url.origin === "https://shows.city" && flyersConfigured(env) ? { flyersEnabled: true } : {}) } : {}) });
  }
  if (url.pathname !== "/api/shows/feedback") return json({ error: "Not found" }, 404);
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!enabled) return json({ error: "Feedback is not available yet" }, 503);
  if (request.headers.get("Origin") !== url.origin) return json({ error: "Origin not allowed" }, 403);
  if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("application/json"))
    return json({ error: "Expected JSON" }, 415);
  if (Number(request.headers.get("Content-Length") || 0) > 8000)
    return json({ error: "Message too large" }, 413);

  let submission;
  try {
    const reader = request.body?.getReader();
    const decoder = new TextDecoder();
    let content = "";
    let bytes = 0;
    if (reader) {
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 8000) {
          await reader.cancel().catch(() => {});
          return json({ error: "Message too large" }, 413);
        }
        content += decoder.decode(value, {stream:true});
      }
      content += decoder.decode();
    }
    submission = JSON.parse(content);
  } catch (_) {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (!submission || typeof submission !== "object") return json({ error: "Invalid submission" }, 400);
  const category = submission.category;
  const details = typeof submission.details === "string" ? submission.details.trim() : "";
  const link = typeof submission.link === "string" ? submission.link.trim() : "";
  const eventId = submission.eventId ?? "";
  if (typeof eventId !== "string" || (eventId && !EVENT_ID.test(eventId))) return json({error:"Invalid listing ID"}, 400);
  if (/[\w.+%-]+@[\w.-]+\.[a-z]{2,}/i.test(details + " " + link))
    return json({error:"Leave out email addresses and private contact information."}, 400);
  const token = typeof submission.token === "string" ? submission.token : "";
  if (!Object.hasOwn(categories, category) || details.length < 10 || details.length > 2000 ||
      token.length < 1 || token.length > 2048 || link.length > 500)
    return json({ error: "Invalid fields" }, 400);
  if (link) {
    try {
      const parsed = new URL(link);
      if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw new Error("Invalid URL");
    } catch (_) {
      return json({ error: "Related link must be an HTTPS URL" }, 400);
    }
  }
  // The isolated review Worker exercises form validation without contacting
  // Siteverify or GitHub. Only the production entry point uses those services.
  if (review) {
    return token === REVIEW_TOKEN
      ? json({ success: true, preview: true }, 201)
      : json({ error: "The review verification token was invalid." }, 403);
  }
  let verified = false;
  try {
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret: env.SHOWS_FEEDBACK_TURNSTILE_SECRET,
        response: token
      })
    });
    if (verification.ok) {
      const data = await verification.json();
      verified = data.success === true && data.action === TURNSTILE_ACTION &&
        data.hostname === url.hostname;
    }
  } catch (_) {}
  if (!verified) return json({ error: "Verification failed. Please retry." }, 403);

  const title = "[SHOWS feedback] " + categories[category] + ": " +
    details.split(/\n/)[0].replace(/\s+/g, " ").replace(/@/g, "＠").slice(0, 80);
  const body = [
    "**Type:** " + categories[category],
    ...(eventId ? ["**SHOWS listing ID:** `" + eventId + "`"] : []),
    "",
    "## Feedback",
    quote(details),
    ...(link ? ["", "**Related link**", quote(link)] : []),
    "",
    "_Submitted through the SHOWS feedback form. This issue is public; it is not an approved calendar change._"
  ].join("\n");
  try {
    const result = await fetch("https://api.github.com/repos/julegan/shows/issues", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.SHOWS_FEEDBACK_GITHUB_TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "shows-feedback-worker",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ title, body })
    });
    if (result.status !== 201) return json({ error: "Could not submit feedback" }, 502);
    return json({ success: true }, 201);
  } catch (_) {
    return json({ error: "Could not submit feedback" }, 502);
  }
}
