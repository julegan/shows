"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {spawnSync}=require("node:child_process");
const text=fs.readFileSync(path.resolve(__dirname,"../.github/workflows/discover.yml"),"utf8");
const required=[
 "Find one existing rolling discovery review",
 "Discover source-listed upcoming events",
 "Reconcile PDX//SUBVERT shows and stage verified additions for review",
 "Propose official art for existing and newly discovered music listings",
 "Record source outcomes and monthly horizon",
 "Retain both review reports even on no-change days",
 "Validate combined source, artwork and calendar data",
 "Create or refresh a single rolling SHOWS review PR"
];
for(const name of required){
 const entry=text.indexOf("      - name: "+name);
 assert(entry>=0,name+" present");
 const next=text.indexOf("      - name: ",entry+1);
 const section=text.slice(entry,next<0?undefined:next);
 assert(!section.includes("if: steps.pending.outputs.skip != 'true'"),name+" must not be skipped because a review is open");
}
const partition=text.indexOf("      - name: Partition verified original additions from editorial review");
const publisher=text.indexOf("      - name: Publish only independently verified original additions");
const reviewStep=text.indexOf("      - name: Create or refresh a single rolling SHOWS review PR");
assert(partition>0&&publisher>partition&&reviewStep>publisher,
 "Trusted originals must be independently partitioned, validated and processed before the usual review PR");
const publishing=text.slice(publisher,reviewStep);
assert(publishing.includes("node tests/validate.js"),"Trusted snapshot is independently revalidated");
assert(publishing.includes("git add -- events.js"),"Trusted publisher may stage only the event dataset");
assert(publishing.includes("git push origin HEAD:refs/heads/main"),"Automated original additions reach canonical main through an optimistic push only");
assert(!publishing.includes("--force")&&!publishing.includes("gh pr merge"),
 "Trusted publication must never bypass branch rules or merge arbitrary PRs");
assert(publishing.includes("cp /tmp/shows-all-proposed-events.js events.js"),
 "Failed trusted publication returns every candidate to manual review");
assert(publishing.includes("git reset --mixed HEAD~1"),
 "Rejected branch-protected or competing updates roll back the local candidate commit");
assert(text.includes("node scripts/trusted-publication.js"),"Source records are filtered by the independently approved trust policy");
for(const name of ["Partition verified original additions from editorial review",
 "Publish only independently verified original additions"]){
 const start=text.indexOf("      - name: "+name);
 const next=text.indexOf("      - name: ",start+1);
 const step=text.slice(start,next<0?undefined:next);
 const pos=step.indexOf("        run: |\n");
 assert(pos>=0,"Trusted step is a shell block: "+name);
 const shell=step.slice(pos+"        run: |\n".length).split("\n")
   .map(line=>line.startsWith("          ")?line.slice(10):line).join("\n");
 const status=spawnSync("bash",["-n"],{input:shell,encoding:"utf8"});
 assert.equal(status.status,0,status.stderr||"Trusted step shell syntax invalid: "+name);
}

const proposalStart=text.indexOf("      - name: Create or refresh a single rolling SHOWS review PR");
// Stop at the next step or job, rather than treating later YAML as shell.
const proposal=text.slice(proposalStart).split(/\n(?= {2}\S| {6}- )/)[0];
assert(proposal.includes("## Plain-language summary"),"Rolling review opens with plain-language context");
assert(proposal.includes("shows-discovery-outcomes.json")&&proposal.includes("m.canonicalAutoAccepted"),"Report actually accepted additions, not merely trust eligibility");
assert(proposal.includes("Calendar trust: review priorities"),"Priority triage appears in the rolling review description");
assert(proposal.includes('gh pr edit "$number" --body-file'),"Rolling PR body must be updated with current source evidence");
assert(proposal.includes('git push --force-with-lease='),"Pending bot branch cannot be force-updated without a lease");
assert(proposal.includes('gh pr create --title'),"A new reviewed PR is opened when needed");
assert(!proposal.includes('gh pr merge'),"Discovery workflow never merges or publishes its proposals");
assert(!proposal.includes('git push origin main'),"Workflow never writes directly to main");
assert(text.includes('gh pr list --state open'),"Detect one existing generated review PR");
assert(text.includes('test("^automation/refresh-[0-9]{8}-[0-9]+$")'),"Only generated review PRs may be refreshed");
assert(text.includes('Refusing to overwrite a non-bot-authored PR.'),"Human-owned PRs are protected");
assert(text.includes('Pending review modifies unexpected files.'),"Non-dataset edits are protected");
const allowedFiles=text.match(/grep -v -E '([^']+)' \|\| true\)" \]; then\s+echo "::error::Pending review modifies unexpected files\./);
const generatedFiles=proposal.match(/^\s+git add -- (.+)$/m);
assert(allowedFiles&&generatedFiles,"The discovery guard and proposal step must declare their file paths");
const allowed=new RegExp(allowedFiles[1]);
for(const filename of generatedFiles[1].split(/\s+/)){
 assert(allowed.test(filename),`The next run must accept its own generated file ${filename}`);
}
assert(!allowed.test("scripts/discover-events.js"),"Workflow inputs stay outside the generated file allowlist");
assert(/uses:\s*actions\/upload-artifact@[a-f0-9]{40}\b/.test(text),"Source reports remain available even on unchanged review days");
const offset=proposal.indexOf("        run: |\n");
assert(offset>=0,"Rolling discovery step must contain a shell script");
const script=proposal.slice(offset+"        run: |\n".length).split("\n")
  .map(line=>line.startsWith("          ")?line.slice(10):line).join("\n");
const syntax=spawnSync("bash",["-n"],{input:script,encoding:"utf8"});
assert.equal(syntax.status,0,syntax.stderr||"Rolling discovery shell syntax invalid");
console.log("PASS — continued collection and one bot-owned rolling review PR with approval and lease guards.");
