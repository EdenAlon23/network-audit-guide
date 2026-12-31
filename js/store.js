// Saved state. Each network is a separate audit, kept only in this browser.
const STORE_KEY = 'network-audit-guide';
const STEPS = SECTIONS.flatMap(section => section.steps.map(step => ({ ...step, section })));
const STEP = Object.fromEntries(STEPS.map(step => [step.id, step]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const newAudit = name => ({ name, gw: '', gw2: '', net: '', createdAt: Date.now(), checks: {}, issues: {}, undo: null });

// Imported files and old storage are untrusted: copy known fields only, with the expected types.
const text = (v, max = 600) => (typeof v === 'string' ? v.slice(0, max) : '');
const time = v => (Number.isFinite(v) ? v : 0);
const oneOf = (v, options, fallback) => (options.includes(v) ? v : fallback);
const list = v => (Array.isArray(v) ? v : []);
const entries = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v) : []);

function cleanAnalysis(a) {
  if (!a || typeof a !== 'object') return null;
  return {
    verdict: oneOf(a.verdict, ['ok', 'bad', 'unclear'], 'unclear'), summary: text(a.summary), next: text(a.next), at: time(a.at),
    learned: list(a.learned).slice(0, 60).map(l => ({ line: text(l?.line, 300), meaning: text(l?.meaning) })),
  };
}
function cleanAudit(a) {
  const audit = newAudit(text(a?.name, 60).trim() || 'רשת ללא שם');
  if (isIp(text(a?.gw))) audit.gw = a.gw;
  if (isIp(text(a?.gw2))) audit.gw2 = a.gw2;
  if (isCidr(text(a?.net))) audit.net = a.net;
  audit.createdAt = time(a?.createdAt) || Date.now();
  for (const [id, c] of entries(a?.checks)) {
    if (!Object.hasOwn(STEP, id)) continue;
    audit.checks[id] = { status: oneOf(c?.status, ['ok', 'bad', 'skip'], ''), note: text(c?.note, 5000), output: text(c?.output, 20000), analysis: cleanAnalysis(c?.analysis) };
  }
  for (const [id, i] of entries(a?.issues)) {
    if (!/^[\w-]{1,80}$/.test(id) || !Object.hasOwn(STEP, i?.step)) continue;
    audit.issues[id] = {
      step: i.step, key: text(i.key, 40) || 'manual', title: text(i.title, 200), why: text(i.why, 1000), verify: text(i.verify, 400),
      severity: oneOf(i.severity, ['high', 'medium', 'low'], 'medium'), status: oneOf(i.status, ['open', 'closed', 'accepted'], 'open'),
      how: text(i.how, 200), at: time(i.at), endedAt: time(i.endedAt), lastTry: text(i.lastTry),
    };
  }
  return audit;
}

function loadStore() {
  const store = { current: '', audits: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    for (const [id, a] of entries(saved?.audits)) {
      if (!/^\w{1,40}$/.test(id)) continue;
      store.audits[id] = cleanAudit(a);
      if (a.undo) store.audits[id].undo = { all: a.undo.all === true, step: oneOf(a.undo.step, Object.keys(STEP), ''), ...(({ checks, issues }) => ({ checks, issues }))(cleanAudit(a.undo)) };
    }
    if (Object.hasOwn(store.audits, saved?.current)) store.current = saved.current;
  } catch { /* first visit, blocked storage or damaged data: start empty */ }
  return store;
}
function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); return true; } catch { return false; }
}

const issuesOf = (audit, stepId, status) => Object.entries(audit.issues).filter(([, i]) => (!stepId || i.step === stepId) && (!status || i.status === status));
const check = (audit, stepId) => (audit.checks[stepId] ??= { status: '', note: '', output: '', analysis: null });

// A step is "bad" exactly while it has an open issue.
function endIssue(audit, id, status, how) {
  const issue = Object.assign(audit.issues[id], { status, how, endedAt: Date.now() });
  const c = check(audit, issue.step);
  if (c.status === 'bad' && !issuesOf(audit, issue.step, 'open').length) c.status = 'ok';
}
function reopenIssue(audit, id) {
  Object.assign(audit.issues[id], { status: 'open', how: '', endedAt: 0, lastTry: '' });
  check(audit, audit.issues[id].step).status = 'bad';
}
function setStatus(audit, stepId, status) {
  const open = issuesOf(audit, stepId, 'open');
  if (status === 'bad' && !open.length) {
    const { problem, caution } = STEP[stepId];
    audit.issues[`${stepId}-manual`] = { step: stepId, key: 'manual', title: problem.title, severity: problem.severity, why: caution, verify: problem.verify, status: 'open', how: '', at: Date.now(), endedAt: 0, lastTry: '' };
  } else if (status !== 'bad') {
    for (const [id] of open) endIssue(audit, id, 'closed', status === 'skip' ? 'השלב סומן לא רלוונטי' : 'השלב סומן ידנית');
  }
  check(audit, stepId).status = status;
}
function applyAnalysis(audit, stepId, raw, publicIp) {
  const found = analyse(stepId, raw, audit), hide = value => redact(value, publicIp, stepId === 'dns');
  for (const p of found.problems) {
    const id = `${stepId}-${p.key}`, before = audit.issues[id];
    audit.issues[id] = { step: stepId, key: p.key, title: hide(p.title), severity: p.severity, why: hide(p.why), verify: p.verify, status: 'open', how: '', at: before?.status === 'open' ? before.at : Date.now(), endedAt: 0, lastTry: '' };
  }
  const current = new Set(found.problems.map(p => `${stepId}-${p.key}`));
  for (const [id, issue] of issuesOf(audit, stepId, 'open')) {
    if (!current.has(id) && issue.key !== 'manual' && provesFixed(issue, raw, audit)) endIssue(audit, id, 'closed', 'אומת בפלט חדש');
  }
  const c = check(audit, stepId);
  c.output = hide(raw).slice(0, 20000);
  c.analysis = { verdict: found.verdict, summary: hide(found.summary), next: found.next, at: Date.now(), learned: found.learned.slice(0, 60).map(l => ({ line: hide(l.line), meaning: hide(l.meaning) })) };
  if (issuesOf(audit, stepId, 'open').length) c.status = 'bad';
  else if (found.verdict === 'ok') c.status = 'ok';
}
function resetAudit(audit, stepId = '') {
  const inScope = id => !stepId || id === stepId;
  const pick = (source, test) => Object.fromEntries(Object.entries(source).filter(test));
  const undo = { all: !stepId, step: stepId, checks: pick(audit.checks, ([id]) => inScope(id)), issues: pick(audit.issues, ([, i]) => inScope(i.step)) };
  audit.checks = pick(audit.checks, ([id]) => !inScope(id));
  audit.issues = pick(audit.issues, ([, i]) => !inScope(i.step));
  audit.undo = undo;
}
function undoReset(audit) {
  Object.assign(audit.checks, audit.undo.checks);
  Object.assign(audit.issues, audit.undo.issues);
  audit.undo = null;
}
