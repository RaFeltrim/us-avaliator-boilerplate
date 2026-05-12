const storySelect = document.querySelector("#story-select");
const storyInput = document.querySelector("#story-input");
const generateButton = document.querySelector("#generate-btn");
const copyButton = document.querySelector("#copy-btn");
const runStatus = document.querySelector("#run-status");
const traceList = document.querySelector("#trace-list");
const agentOutput = document.querySelector("#agent-output");
const stepTemplate = document.querySelector("#agent-step-template");

const fallbackStories = [
  {
    id: "fallback-learning",
    title: "Learning workspace reminder",
    story:
      "As a remote learner, I want to receive a reminder before a live study session, so that I can join on time.\n\nAcceptance Criteria:\n- Reminder is sent 15 minutes before the session starts.\n- The learner can turn reminders on or off.\n- The message includes the session title, date, and join link.",
  },
];

const riskCatalog = [
  {
    type: "Auth",
    signal: /\b(account|profile|login|user|member|learner|customer|patient|owner)\b/i,
    defaultRisk: "Clarify whether only signed-in users can perform this action.",
  },
  {
    type: "Edge cases",
    signal: /\b(schedule|date|time|quantity|booking|session|reminder|upload)\b/i,
    defaultRisk: "Define behavior for empty, duplicated, expired, or conflicting inputs.",
  },
  {
    type: "Accessibility",
    signal: /\b(notification|message|dashboard|form|screen|search|filter|list)\b/i,
    defaultRisk: "Confirm keyboard navigation, focus order, readable labels, and screen reader feedback.",
  },
  {
    type: "Data validation",
    signal: /\b(email|link|amount|name|date|file|field|form|payment|address)\b/i,
    defaultRisk: "Specify validation rules, required fields, and error messages.",
  },
  {
    type: "Performance",
    signal: /\b(search|dashboard|report|list|history|upload|export|many|bulk)\b/i,
    defaultRisk: "Set a response-time expectation for realistic data volumes.",
  },
];

let latestGherkin = "";

init();

async function init() {
  const examples = await loadStories();
  renderStoryOptions(examples);
  storyInput.value = examples[0].story;
  generateButton.addEventListener("click", runPipeline);
  copyButton.addEventListener("click", copyGherkin);
  storySelect.addEventListener("change", () => {
    const selected = examples.find((story) => story.id === storySelect.value);
    if (selected) {
      storyInput.value = selected.story;
      resetOutput();
    }
  });
}

async function loadStories() {
  try {
    const response = await fetch("./data/user-stories.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Example file unavailable");
    return await response.json();
  } catch (error) {
    console.warn("Using embedded fictional examples.", error);
    return fallbackStories;
  }
}

function renderStoryOptions(examples) {
  storySelect.innerHTML = examples
    .map((story) => `<option value="${escapeHtml(story.id)}">${escapeHtml(story.title)}</option>`)
    .join("");
}

function runPipeline() {
  const rawStory = storyInput.value.trim();
  if (!rawStory) {
    runStatus.textContent = "Add a story first";
    return;
  }

  runStatus.textContent = "Running";
  latestGherkin = "";
  copyButton.disabled = true;
  renderTrace(["Queued"]);

  const parsed = storyParser(rawStory);
  const risks = riskAnalyst(parsed, rawStory);
  const gherkin = gherkinWriter(parsed, risks);
  const review = qualityReviewer(parsed, risks, gherkin);
  latestGherkin = gherkin;

  renderTrace(["Queued", "Parsed", "Risks mapped", "Gherkin drafted", "Reviewed"]);
  renderAgentSteps([
    {
      role: "Agent 1",
      title: "Story Parser",
      body: renderParsedStory(parsed),
    },
    {
      role: "Agent 2",
      title: "Risk Analyst",
      body: renderRisks(risks),
    },
    {
      role: "Agent 3",
      title: "Gherkin Writer",
      body: `<pre class="gherkin-output"><code>${escapeHtml(gherkin)}</code></pre>`,
    },
    {
      role: "Agent 4",
      title: "Quality Reviewer",
      body: renderReview(review),
    },
  ]);

  copyButton.disabled = false;
  runStatus.textContent = `Complete: ${review.score}/100`;
}

function storyParser(rawStory) {
  const compactStory = rawStory.replace(/\s+/g, " ").trim();
  const storyMatch = compactStory.match(
    /as an?\s+(.+?),\s*i want\s+(.+?),\s*so that\s+(.+?)(?:\.| acceptance criteria:|$)/i,
  );

  return {
    actor: cleanSentence(storyMatch?.[1]) || "Unclear actor",
    goal: cleanSentence(storyMatch?.[2]) || "Unclear goal",
    benefit: cleanSentence(storyMatch?.[3]) || "Unclear benefit",
    acceptanceCriteria: parseAcceptanceCriteria(rawStory),
    rawStory,
  };
}

function parseAcceptanceCriteria(rawStory) {
  const markerIndex = rawStory.toLowerCase().indexOf("acceptance criteria");
  const source = markerIndex >= 0 ? rawStory.slice(markerIndex) : rawStory;

  const criteria = source
    .split("\n")
    .map((line) => line.replace(/^[-*0-9.)\s]+/, "").trim())
    .filter((line) => line && !/^acceptance criteria:?$/i.test(line));

  return criteria.length > 0 ? criteria : ["Acceptance criteria should be made explicit."];
}

function riskAnalyst(parsed, rawStory) {
  return riskCatalog.map((risk) => {
    const matched = risk.signal.test(rawStory);
    return {
      type: risk.type,
      severity: matched ? "Medium" : "Low",
      note: matched
        ? risk.defaultRisk
        : `Add a quick QA check for ${risk.type.toLowerCase()} before implementation.`,
    };
  });
}

function gherkinWriter(parsed, risks) {
  const featureName = titleCase(parsed.goal.replace(/^to\s+/i, ""));
  const workflowName = normalizeAction(parsed.goal);
  const benefit = normalizeBenefit(parsed.benefit);
  const mainScenario = parsed.acceptanceCriteria[0] || "The behavior is completed successfully.";
  const validationRisk = risks.find((risk) => risk.type === "Data validation");
  const accessibilityRisk = risks.find((risk) => risk.type === "Accessibility");

  const criteriaScenarios = parsed.acceptanceCriteria
    .slice(0, 3)
    .map((criterion, index) => {
      const scenarioName = index === 0 ? "Complete the primary workflow" : `Acceptance rule ${index + 1}`;
      return [
        `  Scenario: ${scenarioName}`,
        `    Given ${articleFor(parsed.actor)} ${parsed.actor} has access to the feature`,
        `    When the user follows the workflow for "${workflowName}"`,
        `    Then ${lowercaseFirst(criterion)}`,
      ].join("\n");
    })
    .join("\n\n");

  return [
    `Feature: ${featureName}`,
    `  In order to ${benefit}`,
    `  As ${articleFor(parsed.actor)} ${parsed.actor}`,
    `  I want ${parsed.goal}`,
    "",
    criteriaScenarios,
    "",
    "  Scenario: Reject incomplete or invalid input",
    `    Given ${articleFor(parsed.actor)} ${parsed.actor} provides incomplete information`,
    `    When the user follows the workflow for "${workflowName}"`,
    `    Then the system explains what must be corrected`,
    `    And no invalid state is saved`,
    "",
    "  Scenario: Preserve accessibility feedback",
    `    Given ${articleFor(parsed.actor)} ${parsed.actor} uses keyboard navigation`,
    `    When the workflow result is displayed`,
    `    Then status feedback is available without relying only on color`,
    `    And focus remains in a predictable location`,
    "",
    `  # QA notes: ${mainScenario}`,
    `  # ${validationRisk.note}`,
    `  # ${accessibilityRisk.note}`,
  ].join("\n");
}

function qualityReviewer(parsed, risks, gherkin) {
  let score = 58;
  if (!parsed.actor.includes("Unclear")) score += 10;
  if (!parsed.goal.includes("Unclear")) score += 10;
  if (!parsed.benefit.includes("Unclear")) score += 8;
  score += Math.min(parsed.acceptanceCriteria.length, 4) * 4;
  score += gherkin.includes("Reject incomplete") ? 4 : 0;
  score += gherkin.includes("accessibility") ? 4 : 0;

  const mediumRisks = risks.filter((risk) => risk.severity === "Medium").length;
  score = Math.min(96, score - Math.max(0, mediumRisks - 3) * 2);

  const suggestions = [];
  if (parsed.acceptanceCriteria.length < 3) {
    suggestions.push("Add at least three acceptance criteria covering success, failure, and feedback.");
  }
  if (risks.some((risk) => risk.type === "Auth" && risk.severity === "Medium")) {
    suggestions.push("State the permission model and session assumptions explicitly.");
  }
  suggestions.push("Attach examples of invalid input and expected error copy before automation.");
  suggestions.push("Tag scenarios by risk area when moving this draft into a test suite.");

  return {
    score,
    summary:
      score >= 85
        ? "Strong candidate for BDD refinement and automation planning."
        : "Useful draft, but it needs sharper rules before automation.",
    suggestions,
  };
}

function renderTrace(items) {
  traceList.innerHTML = items
    .map((item, index) => `<li class="${index > 0 ? "is-complete" : ""}">${escapeHtml(item)}</li>`)
    .join("");
}

function renderAgentSteps(steps) {
  agentOutput.innerHTML = "";
  steps.forEach((step) => {
    const node = stepTemplate.content.cloneNode(true);
    node.querySelector(".agent-role").textContent = step.role;
    node.querySelector("h3").textContent = step.title;
    node.querySelector(".agent-body").innerHTML = step.body;
    agentOutput.appendChild(node);
  });
}

function renderParsedStory(parsed) {
  return `
    <dl>
      <dt>Actor</dt><dd>${escapeHtml(parsed.actor)}</dd>
      <dt>Goal</dt><dd>${escapeHtml(parsed.goal)}</dd>
      <dt>Benefit</dt><dd>${escapeHtml(parsed.benefit)}</dd>
      <dt>Criteria</dt><dd>${escapeHtml(String(parsed.acceptanceCriteria.length))} detected</dd>
    </dl>
    <ol>${parsed.acceptanceCriteria.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>
  `;
}

function renderRisks(risks) {
  return `<ul>${risks
    .map(
      (risk) =>
        `<li><strong>${escapeHtml(risk.type)} (${escapeHtml(risk.severity)}):</strong> ${escapeHtml(
          risk.note,
        )}</li>`,
    )
    .join("")}</ul>`;
}

function renderReview(review) {
  return `
    <div class="score-line">
      <span class="score-pill">${escapeHtml(String(review.score))}</span>
      <p>${escapeHtml(review.summary)}</p>
    </div>
    <ul>${review.suggestions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  `;
}

async function copyGherkin() {
  if (!latestGherkin) return;

  try {
    await navigator.clipboard.writeText(latestGherkin);
    runStatus.textContent = "Gherkin copied";
  } catch {
    const helper = document.createElement("textarea");
    helper.value = latestGherkin;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
    runStatus.textContent = "Gherkin copied";
  }
}

function resetOutput() {
  latestGherkin = "";
  copyButton.disabled = true;
  runStatus.textContent = "Ready";
  renderTrace([]);
  agentOutput.innerHTML = `
    <div class="empty-state">
      <p class="empty-kicker">Waiting for input</p>
      <p>Choose or edit a fictional story, then run the local agents.</p>
    </div>
  `;
}

function cleanSentence(value = "") {
  return value.replace(/\s+/g, " ").replace(/[.;:]$/g, "").trim();
}

function normalizeAction(goal) {
  return goal.replace(/^to\s+/i, "").trim();
}

function normalizeBenefit(benefit) {
  return benefit
    .replace(/^(i|we)\s+(can|could|am able to|are able to)\s+/i, "")
    .replace(/^(i|we)\s+/i, "")
    .trim();
}

function lowercaseFirst(value) {
  return value ? value.charAt(0).toLowerCase() + value.slice(1) : value;
}

function titleCase(value) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function articleFor(value) {
  return /^[aeiou]/i.test(value.trim()) ? "an" : "a";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
