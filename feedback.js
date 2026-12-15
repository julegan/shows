(() => {
  "use strict";
  const dialog = document.getElementById("feedbackDialog");
  const form = document.getElementById("feedbackForm");
  if (!dialog || !form) return;

  const status = document.getElementById("feedbackStatus");
  const submit = document.getElementById("feedbackSubmit");
  const done = document.getElementById("feedbackDone");
  const verification = document.getElementById("feedbackVerification");
  const endpoint = "/api/shows/feedback";
  let sitekey = "";
  let preview = false;
  let widgetId = null;
  let loader = null;
  const eventNotice = document.getElementById("feedbackEvent");
  const title = document.getElementById("feedbackTitle");
  const category = document.getElementById("feedbackCategory");
  const link = document.getElementById("feedbackLink");
  const details = document.getElementById("feedbackDetails");
  const prompts = {
    "missing-event": ["Submit a show", "Include the lineup, date, time and venue if you know them."],
    correction: ["Report a correction", "Tell us what changed and which details to update."],
    cancellation: ["Report a cancellation", "Tell us which show was canceled and where it was announced."],
    bug: ["Report a problem", "What were you trying to do, and what happened?"],
    idea: ["Send feedback", "What would make SHOWS more useful to you?"]
  };
  function describeReport() {
    const [heading, hint] = prompts[category.value];
    title.textContent = heading;
    document.getElementById("feedbackHint").textContent = hint + " (10–2,000 characters)";
  }
  category.addEventListener("change", describeReport);
  for (const field of [link, details]) {
    field.addEventListener("input", () => field.setCustomValidity(""));
  }
  function validSource(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  let previousFocus = null;
  let eventId = "";
  let session = 0;

  function message(value) { status.textContent = value; }
  function loadVerification() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (loader) return loader;
    loader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Verification unavailable"));
      script.onerror = () => reject(new Error("Verification unavailable"));
      document.head.appendChild(script);
    }).catch(error => { loader = null; throw error; });
    return loader;
  }

  async function openFeedback(options = {}) {
    if (!sitekey || dialog.open) return;
    previousFocus = document.activeElement;
    const currentSession = ++session;
    eventId = options.eventId || "";
    eventNotice.hidden = !eventId;
    eventNotice.textContent = eventId ? "Listing: " + options.eventTitle : "";
    form.hidden = false;
    done.hidden = true;
    form.reset();
    category.value = options.category || "idea";
    describeReport();
    link.value = options.link || "";
    link.setCustomValidity("");
    details.setCustomValidity("");
    message("");
    dialog.showModal();
    category.focus();
    dialog.scrollTop = 0;
    submit.disabled = true;
    try {
      const turnstile = await loadVerification();
      if (!dialog.open || currentSession !== session) return;
      if (widgetId === null) {
        widgetId = turnstile.render(verification, { sitekey, action: "shows_feedback", theme: "dark", size: verification.clientWidth < 300 ? "compact" : "flexible" });
      } else {
        turnstile.reset(widgetId);
      }
      submit.disabled = false;
    } catch (_) {
      if (dialog.open && currentSession === session) message("Verification couldn’t load. Reopen the form to try again or email SHOWS.");
    }
  }

  window.SHOWS_OPEN_FEEDBACK = openFeedback;
  document.querySelectorAll("[data-feedback-launch]").forEach(link => {
    link.addEventListener("click", event => {
      if (!sitekey || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openFeedback({category:link.dataset.feedbackLaunch});
    });
  });
  document.getElementById("feedbackClose").addEventListener("click", () => dialog.close());
  done.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (widgetId !== null) window.turnstile?.reset(widgetId);
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    if (link.value && !validSource(link.value)) {
      link.setCustomValidity("Use an https:// link without login details, or leave this field blank.");
      link.reportValidity();
      return;
    }
    if (details.value.trim().length < 10) {
      details.setCustomValidity("Enter at least 10 characters, excluding spaces at the beginning and end.");
      details.reportValidity();
      return;
    }
    const token = widgetId === null ? "" : window.turnstile?.getResponse(widgetId);
    if (!token) { message("Complete the verification to send feedback."); return; }
    const payload = {
      category: category.value,
      details: details.value.trim(),
      link: link.value.trim(),
      eventId,
      token
    };
    const currentSession = session;
    submit.disabled = true;
    message("Sending…");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (currentSession !== session || !dialog.open) return;
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        if (result.error === "Leave out email addresses and private contact information.") {
          message(result.error);
          return;
        }
        throw new Error("Submission failed");
      }
      form.hidden = true;
      done.hidden = false;
      message(preview ? "Test complete. This report was discarded." : "Thank you — your feedback was sent for review.");
      done.focus();
    } catch (_) {
      if (currentSession === session && dialog.open) message("Couldn’t send your report. Please try again.");
    } finally {
      // Siteverify tokens are single-use. Reset after every AJAX submission.
      if (currentSession === session) {
        if (widgetId !== null) window.turnstile?.reset(widgetId);
        submit.disabled = false;
      }
    }
  });

  // Enable the affordance only when the deployed receiver and spam protection
  // are configured. Mail links remain available if the receiver is unavailable.
  fetch(endpoint + "/config", { cache: "no-store" })
    .then(response => { if (!response.ok) throw new Error("Unavailable"); return response.json(); })
    .then(config => {
      if (config.enabled !== true || typeof config.sitekey !== "string" || !config.sitekey) return;
      sitekey = config.sitekey;
      preview = config.preview === true;
      if (preview) {
        const notice = document.createElement("p");
        notice.className = "frame shows-review-notice";
        notice.textContent = "Development preview · Test reports are discarded";
        document.getElementById("main").before(notice);
        form.querySelector(".shows-feedback-privacy").textContent = "This is a test report. It will be discarded. Use sample information.";
      }
      window.SHOWS_FEEDBACK_READY = true;
      document.querySelectorAll("#eventDialog [data-report]").forEach(button => { button.hidden = false; });
    })
    .catch(() => {});
})();
