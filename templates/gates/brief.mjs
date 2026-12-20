const MODE_PLAYBOOKS = Object.freeze({
  lite: 'Mode lite: Verify assumptions inline, make the minimal reversible step, run the narrowest local check, and report exact evidence.',
  standard: 'Mode standard: Confirm goal, inspect touched files and callers, reuse first, split checks, run targeted tests/lint/build, and report gaps.',
  deep: 'Mode deep: Map scope and risks, maintain an evidence log, verify happy and failure paths, inspect diff and clean start, and HOLD if missing evidence.',
  'dual-lite': 'Mode dual-lite: Run local checks with an evidence log, then one-pass fresh review against the owner plan at a pinned revision; HOLD if missing.',
  'dual-full': 'Mode dual-full: Separate build and read-only review with local checks and an evidence log; require fresh review and owner plan at a pinned revision; HOLD if missing.',
});

const SKILL_PLAYBOOKS = Object.freeze({
  'dual-office-bootstrap': 'Scaffold Executive and read-only Advisory offices, charter, decision log, review folders, and unified gate.',
  'dual-office-adopt-existing': 'Baseline the existing repository, preserve live flows and applied migrations, and attach governance without rewrites.',
  'dual-office-design-contract': 'Lock palette tokens, typography, shell geometry, RTL/LTR rules, and local-asset constraints before UI edits.',
  'dual-office-live-ux-audit': 'Audit live browser flows across roles, desktop/tablet/mobile viewports, and locales; log observed counts and findings.',
  'dual-office-model-orchestration': 'Route handoffs to authorized clients only; include pinned revision, required evidence, and permission limits.',
  'dual-office-phase-gate': 'Verify claims directly in source, diff, and unmocked checks; return pass or HOLD with file:line evidence.',
});

const SKILL_ORDER = Object.freeze([
  'dual-office-bootstrap',
  'dual-office-adopt-existing',
  'dual-office-design-contract',
  'dual-office-live-ux-audit',
  'dual-office-model-orchestration',
  'dual-office-phase-gate',
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

export function brief(decision) {
  const input = decision && typeof decision === 'object' ? decision : {};
  const modeKey = typeof input.mode === 'string' && hasOwn(MODE_PLAYBOOKS, input.mode) ? input.mode : null;
  const readOnly = Boolean(input.readOnly);

  const requested = new Set();
  if (Array.isArray(input.skills)) {
    for (const item of input.skills) {
      if (typeof item === 'string' && hasOwn(SKILL_PLAYBOOKS, item)) {
        requested.add(item);
      }
    }
  }
  const selected = SKILL_ORDER.filter((id) => requested.has(id));

  if (readOnly && modeKey === 'lite') return 'Dual-Office v4 | Mode: lite | Read-only: yes. Answer directly. No changes, delegation or publishing.';
  const lines = [
    `Dual-Office v4 | Mode: ${modeKey ?? 'invalid'} | Read-only: ${readOnly ? 'yes' : 'no'}`,
    readOnly
      ? 'Read-only overrides all mutations: inspect and report only; no edits, writes, deletes, staging, commits, or mutating commands.'
      : 'Read-only overrides all mutations whenever active.',
    modeKey ? MODE_PLAYBOOKS[modeKey] : 'Mode invalid: HOLD and reassess before acting.',
    'Checks: Run relevant local checks and read actual output; never claim pass without observed evidence.',
    'Scope: Reassess mode and plan immediately on any scope, risk, or file-count increase.',
    'Auth: No permission grants and no model review unless owner authorized for this project.',
    ...(modeKey?.startsWith('dual-') ? [
      'Run the trusted adaptive.mjs review for this checkout before delivery. One authorized repair and fresh recheck at most, then escalate unresolved findings.'
    ] : []),
    'Gate: Return HOLD if any required check, evidence, review, or authorization is missing.',
  ];

  if (selected.length === 0) {
    lines.push('No additional Dual-Office skills needed.');
  } else {
    lines.push(`Skills: Load these Dual-Office skills from the trusted installation: ${selected.join(', ')}.`);
    for (const id of selected) {
      lines.push(`- ${id}: ${SKILL_PLAYBOOKS[id]}`);
    }
  }

  return lines.join('\n');
}
