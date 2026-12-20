const assert = require("node:assert/strict");
const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const logic = fs.readFileSync("feedback.js", "utf8");
const css = fs.readFileSync("beta.css", "utf8");
for (const id of ["feedbackDialog", "feedbackForm", "feedbackCategory", "feedbackDetails", "feedbackLink", "feedbackVerification", "feedbackStatus"]) {
  assert.match(html, new RegExp('id="' + id + '"'), "Missing feedback control: " + id);
}
assert.match(html, /mailto:hello@shows.city[^"]+" data-feedback-launch="missing-event"/, "Email fallback for submissions is always available");
assert.match(html, /Your report will be public/, "Public issue privacy notice required");
assert.doesNotMatch(html, /type="email"/, "Public reports do not request contact information");
assert.match(html, /<script src="\.\/feedback\.js"><\/script>/);
assert.match(logic, /fetch\(endpoint \+ "\/config"/, "Availability gate required");
assert.match(logic, /window\.SHOWS_OPEN_FEEDBACK/, "Event report shortcut required");
assert.match(logic, /\/api\/shows\/feedback/, "Same-origin feedback endpoint required");
assert.match(app, /data-report/, "Report listing action required");
assert.match(css, /\.sheet-report\[hidden\]/, "Hidden UI must remain hidden");
console.log("SHOWS in-app feedback controls validated");
assert.match(html, /id="submit-show"[^>]+class="sticker-submit"/, "Sticker submission entry required");
assert.match(html, /Feedback, corrections &amp; support/, "Distinct feedback entry required");
assert.match(html, /id="feedbackCamera"[^>]+capture="environment"/, "Camera picker uses a native capture hint");
assert.match(logic, /within a few days/, "Confirmation should set a review expectation");
for (const page of ["index.html","about/index.html","privacy/index.html","accessibility/index.html"]) {
  assert.doesNotMatch(fs.readFileSync(page,"utf8"), /github\.com\/julegan\/shows|\bGitHub\b/i, page+" must not advertise the repository");
}
assert.match(fs.readFileSync("privacy/index.html","utf8"), /public issue tracker and can be read by anyone/, "Public report disclosure must be preserved");
