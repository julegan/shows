/* SHOWS GA4 page + product interaction analytics; no interactive consent interface.
 * Honor previous refusals and browser privacy signals. Custom events use bounded, non-PII parameters.
 */
(() => {
  "use strict";
  const MEASUREMENT_ID = window.SHOWS_GA4_ID;
  const CONSENT_KEY = "shows.analytics.choice.v1";
  const optOutKey = "ga-disable-" + MEASUREMENT_ID;
  const browserOptOut = navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === "1" || window.doNotTrack === "1";
  const isProduction = window.location.hostname === "shows.city" && /^G-[A-Z0-9]+$/.test(MEASUREMENT_ID ?? "");

  const cleanName = value => String(value || "").toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
  const cleanValue = value => {
    if (typeof value === "boolean" || typeof value === "number") return value;
    return String(value ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 80);
  };
  const SAFE_PARAMETERS = new Set([
    "project", "interaction", "component", "item_id", "item_type", "position",
    "value", "view", "filter_type", "filter_value", "active_filter_count",
    "results_count", "destination_type", "share_method", "artist_id", "provider", "featured"
  ]);
  window.showsAnalytics = {
    enabled: false,
    track(name, parameters = {}) {
      if (!this.enabled || typeof window.gtag !== "function") return false;
      const eventName = cleanName(name);
      if (!eventName) return false;
      const safe = {};
      for (const [key, value] of Object.entries(parameters || {})) {
        if (!SAFE_PARAMETERS.has(key) || value == null) continue;
        safe[key] = cleanValue(value);
      }
      window.gtag("event", eventName, safe);
      return true;
    }
  };

  window[optOutKey] = true;
  let previouslyDeclined = true;
  try {
    previouslyDeclined = localStorage.getItem(CONSENT_KEY) === "deny";
  } catch (_) {
    // Fail closed when a previous refusal cannot be checked.
  }

  const optOut = document.getElementById("analyticsOptOut");
  if (optOut) {
    const status = document.getElementById("analyticsStatus");
    optOut.hidden = !isProduction || browserOptOut || previouslyDeclined;
    if (!isProduction) status.textContent = "Analytics is not active on this version of SHOWS.";
    else if (browserOptOut || previouslyDeclined) status.textContent = "Analytics is off in this browser.";
    optOut.addEventListener("click", () => {
      window[optOutKey] = true;
      window.showsAnalytics.enabled = false;
      try {
        localStorage.setItem(CONSENT_KEY, "deny");
        status.textContent = "Analytics is off in this browser.";
      } catch (_) {
        status.textContent = "Analytics is off for this visit. Your browser couldn’t save the setting.";
      }
      // GA cookies use the host or registrable domain and the site-wide path.
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=", 1)[0].trim();
        if (name !== "_ga" && !/^_ga_[A-Z0-9]+$/.test(name)) continue;
        document.cookie = name + "=; Max-Age=0; path=/";
        document.cookie = name + "=; Max-Age=0; path=/; domain=shows.city";
      }
      optOut.hidden = true;
    });
  }

  if (!isProduction || browserOptOut || previouslyDeclined) return;
  window[optOutKey] = false;
  window.showsAnalytics.enabled = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  // Analytics is enabled by default; this is not a record of visitor consent.
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });
  window.gtag("js", new Date());
  // Strip query strings/fragments from referrers as well as page locations.
  let pageReferrer = "";
  try {
    const referrer = new URL(document.referrer);
    if (referrer.protocol === "https:" || referrer.protocol === "http:") pageReferrer = referrer.origin + referrer.pathname;
  } catch (_) {}
  window.gtag("config", MEASUREMENT_ID, {
    send_page_view: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_referrer: pageReferrer,
    page_location: window.location.origin + window.location.pathname
  });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  tag.id = "shows-google-tag";
  document.head.appendChild(tag);
})();
