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
  let flyersEnabled = false;
  let widgetAction = "";
  let verificationGeneration = 0;
  let activeRequest = null;
  let widgetId = null;
  let loader = null;
  const eventNotice = document.getElementById("feedbackEvent");
  const title = document.getElementById("feedbackTitle");
  const category = document.getElementById("feedbackCategory");
  const missingCategory = category.querySelector('option[value="missing-event"]');
  const link = document.getElementById("feedbackLink");
  const details = document.getElementById("feedbackDetails");
  const flyerSection = document.getElementById("feedbackFlyerSection");
  const flyer = document.getElementById("feedbackFlyer");
  const camera = document.getElementById("feedbackCamera");
  const flyerPreview = document.getElementById("feedbackFlyerPreview");
  const flyerName = document.getElementById("feedbackFlyerName");
  const recovery = document.getElementById("feedbackRecovery");
  let activePicker = flyer;
  let previewURL = "";
  const flyerSelected = document.getElementById("feedbackFlyerSelected");
  const flyerRights = document.getElementById("feedbackFlyerRights");
  const flyerRemove = document.getElementById("feedbackFlyerRemove");
  const flyerError = document.getElementById("feedbackFlyerError");
  const publicPrivacy = document.getElementById("feedbackPrivacy");
  const flyerPrivacy = document.getElementById("feedbackFlyerPrivacy");
  const acceptedTypes = ["image/jpeg","image/png","image/webp"];
  let busy = false;
  function flyerProblem(file) {
    if (!file) return "";
    if (!file.size) return "Choose a non-empty image.";
    if (file.size > 5000000) return "Choose an image of 5 MB or less.";
    if (!(acceptedTypes.includes(file.type) || (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name))))
      return "Choose a JPG, PNG or WebP image.";
    return "";
  }
  function selectedFlyer() {
    const file = flyerSection.hidden ? null : activePicker.files?.[0];
    return file && !flyerProblem(file) ? file : null;
  }
  function actionForForm() { return selectedFlyer() && !preview ? "shows_flyer" : "shows_feedback"; }
  function clearThumbnail() {
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = "";
    flyerPreview.hidden = true;
    flyerPreview.removeAttribute("src");
    flyerName.textContent = "";
  }
  function setThumbnail() {
    clearThumbnail();
    const file = activePicker.files?.[0];
    if (!file) return;
    flyerName.textContent = file.name;
    if (!flyerProblem(file)) {
      previewURL = URL.createObjectURL(file);
      flyerPreview.src = previewURL;
      flyerPreview.hidden = false;
    }
  }
  function clearRecovery() {
    recovery.hidden = true;
    recovery.textContent = "";
    submit.textContent = category.value === "missing-event" ? "Send for review" : "Send feedback";
  }
  function clearFlyer() {
    flyer.value = "";
    camera.value = "";
    activePicker = flyer;
    camera.setCustomValidity("");
    clearThumbnail();
    flyerRights.checked = false;
    flyer.setCustomValidity("");
    flyerError.textContent = "";
  }
  function updateFlyer() {
    const visible = (flyersEnabled || preview) && category.value === "missing-event" && !eventId;
    if (!visible) clearFlyer();
    flyerSection.hidden = !visible;
    camera.disabled = flyer.disabled = busy || !visible;
    const file = visible ? activePicker.files?.[0] : null;
    const problem = flyerProblem(file);
    flyer.setCustomValidity(activePicker === flyer ? problem : "");
    camera.setCustomValidity(activePicker === camera ? problem : "");
    flyerError.textContent = problem;
    flyerSelected.hidden = !file;
    flyerRights.parentElement.hidden = !file || Boolean(problem);
    flyerRights.disabled = busy || !file || Boolean(problem);
    flyerRights.required = Boolean(file && !problem);
    flyerRemove.disabled = busy;
    const privateSubmission = Boolean(file && !problem && !preview);
    publicPrivacy.hidden = privateSubmission;
    flyerPrivacy.hidden = !privateSubmission;
    details.setAttribute("aria-describedby", "feedbackHint " + (privateSubmission ? "feedbackFlyerPrivacy" : "feedbackPrivacy"));
  }
  function attachmentChanged(event) {
    if (event?.target === camera || event?.target === flyer) {
      activePicker = event.target;
      const other = activePicker === camera ? flyer : camera;
      other.value = "";
      other.setCustomValidity("");
    }
    clearRecovery();
    flyerRights.checked = false;
    updateFlyer();
    setThumbnail();
    if (dialog.open) refreshVerification();
  }
  flyer.addEventListener("change", attachmentChanged);
  camera.addEventListener("change", attachmentChanged);
  flyerRemove.addEventListener("click", () => {
    clearFlyer();
    attachmentChanged();
    flyer.focus();
  });
  const prompts = {
    "missing-event": ["Submit a show", "Include the lineup, date, time and venue if you know them."],
    correction: ["Report a correction", "Tell us what changed and which details to update."],
    cancellation: ["Report a cancellation", "Tell us which show was canceled and where it was announced."],
    bug: ["Report a problem", "What were you trying to do, and what happened?"],
    idea: ["Send feedback", "What would make SHOWS more useful to you?"]
  };
  function describeReport() {
    const [heading, hint] = prompts[category.value];
    const submitting = category.value === "missing-event";
    title.textContent = submitting ? heading : "Feedback & support";
    document.getElementById("feedbackCategoryLabel").hidden = submitting;
    category.hidden = submitting;
    document.getElementById("feedbackDetailsLabel").textContent = submitting ? "Show details (required)" : "Details (required)";
    document.getElementById("feedbackLinkLabel").textContent = submitting ? "Original event or announcement link (optional)" : "Related link (optional)";
    document.getElementById("feedbackIntro").textContent = submitting ?
      "We check shows against original announcements. Submission does not guarantee publication." :
      "Tell us about a correction, cancellation, question, problem or suggestion.";
    clearRecovery();
    document.getElementById("feedbackHint").textContent = hint + " (10–2,000 characters)";
  }
  category.addEventListener("change", () => {
    describeReport();
    updateFlyer();
    if (dialog.open) refreshVerification();
  });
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

  async function refreshVerification() {
    const currentSession = session;
    const generation = ++verificationGeneration;
    const action = actionForForm();
    submit.disabled = true;
    try {
      const turnstile = await loadVerification();
      if (!dialog.open || currentSession !== session || generation !== verificationGeneration) return;
      if (widgetId !== null && widgetAction !== action) {
        turnstile.remove(widgetId);
        widgetId = null;
      }
      if (widgetId === null) {
        widgetId = turnstile.render(verification, {sitekey,action,theme:"dark",size:verification.clientWidth < 300 ? "compact" : "flexible"});
        widgetAction = action;
      } else {
        turnstile.reset(widgetId);
      }
      submit.disabled = busy;
    } catch (_) {
      if (dialog.open && currentSession === session && generation === verificationGeneration)
        message("Verification couldn’t load. Reopen the form to try again or email SHOWS.");
    }
  }

  async function openFeedback(options = {}) {
    if (!sitekey || dialog.open) return;
    previousFocus = document.activeElement;
    ++session;
    busy = false;
    for (const field of [category,link,details]) field.disabled = false;
    eventId = options.eventId || "";
    eventNotice.hidden = !eventId;
    eventNotice.textContent = eventId ? "Listing: " + options.eventTitle : "";
    form.hidden = false;
    done.hidden = true;
    const startingCategory = options.category || "idea";
    // The show entry and the general feedback entry share validation, not report-type choices.
    if (startingCategory === "missing-event") category.append(missingCategory);
    else missingCategory.remove();
    form.reset();
    category.value = startingCategory;
    describeReport();
    clearFlyer();
    updateFlyer();
    link.value = options.link || "";
    link.setCustomValidity("");
    details.setCustomValidity("");
    message("");
    dialog.showModal();
    title.focus();
    dialog.scrollTop = 0;
    await refreshVerification();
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
    ++session;
    activeRequest?.abort();
    activeRequest = null;
    busy = false;
    clearFlyer();
    if (widgetId !== null) window.turnstile?.reset(widgetId);
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled || busy) return;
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
    const file = selectedFlyer();
    if (file && !flyerRights.checked) {flyerRights.reportValidity(); return;}
    if (widgetAction !== actionForForm()) {refreshVerification(); return;}
    const token = widgetId === null ? "" : window.turnstile?.getResponse(widgetId);
    if (!token) { message("Complete the verification to send feedback."); return; }
    const payload = {
      category: category.value,
      details: details.value.trim(),
      link: link.value.trim(),
      eventId,
      token
    };
    clearRecovery();
    const currentSession = session;
    const controller = new AbortController();
    activeRequest = controller;
    busy = true;
    submit.disabled = true;
    for (const field of [category,link,details]) field.disabled = true;
    updateFlyer();
    message(file && !preview ? "Preparing your flyer…" : "Sending…");
    const failureMessages = {
      "invalid-fields":"Check the event details, HTTPS link and artwork permission. Leave out private contact information.",
      "limit":"The flyer submission limit has been reached for today. Try again later or send details without a flyer.",
      "busy":"Flyer intake is busy. Please try again shortly.",
      "verification":"Verification expired or failed. Please try again.",
      "file-too-large":"Choose an image of 5 MB or less.",
      "unsupported-file":"Choose a valid JPG, PNG or WebP image.",
      "animated-file":"Choose a still image, not an animated image.",
      "invalid-file":"This image couldn't be read. Choose another image.",
      "invalid-dimensions":"Choose a smaller image (up to 20 megapixels).",
      "read-timeout":"The upload took too long. Please try again.",
      "processing-failed":"The flyer couldn't be processed. Try another image or submit the details without a flyer.",
      "unavailable":"Flyer uploads are temporarily unavailable. You can remove the image and send the details alone."
    };
    async function checked(response) {
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const safe = failureMessages[result.error] ||
          (result.error === "Leave out email addresses and private contact information." ? result.error : null);
        throw Object.assign(new Error("Submission failed"),{safeMessage:safe});
      }
      return result;
    }
    try {
      if (file && !preview) {
        const ready = await checked(await fetch("/api/shows/flyers/authorize", {
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({...payload,rights:true}),signal:controller.signal
        }));
        if (currentSession !== session || !dialog.open) return;
        if (typeof ready.ticket !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(ready.ticket))
          throw Object.assign(new Error("Invalid ticket"),{safeMessage:"Couldn’t prepare the flyer. Please try again."});
        message("Sending flyer…");
        await checked(await fetch("/api/shows/flyers/upload", {
          method:"POST",headers:{"Content-Type":"application/octet-stream","X-SHOWS-Flyer-Ticket":ready.ticket},
          body:file,signal:controller.signal
        }));
      } else {
        // The existing hosted preview only accepts disposable text reports.
        // Never transmit actual flyer bytes in review mode.
        await checked(await fetch(endpoint, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),signal:controller.signal
        }));
      }
      if (currentSession !== session || !dialog.open) return;
      form.hidden = true;
      done.hidden = false;
      message(preview ? (file ? "Test complete. Your flyer stayed on your device. The test report was discarded." : "Test complete. This report was discarded.") :
        payload.category === "missing-event" ?
          "Thank you for contributing. We typically review submissions within a few days. Publication is not guaranteed." :
          "Thank you for your feedback. We typically review reports within a few days.");
      done.focus();
    } catch (error) {
      if (currentSession === session && dialog.open) {
        const explanation = error.safeMessage || "Couldn’t send your report. Please try again.";
        if (file) {
          message("");
          recovery.textContent = explanation + " Your details, flyer and artwork permission are still here. Retry, select another image, or remove the flyer to submit details only.";
          recovery.hidden = false;
          submit.textContent = "Retry submission";
          recovery.focus();
        } else {
          recovery.textContent = explanation;
          recovery.hidden = false;
          recovery.focus();
          message("");
        }
      }
    } finally {
      // Siteverify tokens are single-use. Reset after each attempted submission.
      if (currentSession === session) {
        activeRequest = null;
        busy = false;
        for (const field of [category,link,details]) field.disabled = false;
        updateFlyer();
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
      flyersEnabled = config.flyersEnabled === true;
      if (preview) {
        const notice = document.createElement("p");
        notice.className = "frame shows-review-notice";
        notice.textContent = "Development preview · Test reports are discarded";
        document.getElementById("main").before(notice);
        publicPrivacy.textContent = "This is a test report. It will be discarded. Use sample information. Selected flyers stay on your device.";
      }
      window.SHOWS_FEEDBACK_READY = true;
      document.querySelectorAll("#eventDialog [data-report]").forEach(button => { button.hidden = false; });
    })
    .catch(() => {});
})();
