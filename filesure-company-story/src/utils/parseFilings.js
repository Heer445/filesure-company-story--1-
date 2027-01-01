// parseFilings(input, { autoFixUnitTypo, asOf, maxFilings }) -> { meta, financials, timeline, anomalies }
// Pure JS, no React. Never throws. All money in `financials` is in ₹ lakhs.

const TO_LAKHS = { rupees: 1e-5, lakhs: 1, crores: 100 };
const RANK = { high: 0, medium: 1, info: 2 };
// Extended filing dates by FY start year. Update when MCA issues new circulars.
const EXTENDED = {
  2024: { accounts: '2026-01-31', return: '2026-01-31' },
  2025: { accounts: '2026-12-31', return: '2027-01-31' },
};

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const round = (n) => Math.round(n * 1e5) / 1e5;
const inr = (n) => Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const fyLabel = (y) => `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
const fyOfDate = (iso) => Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 4 ? 1 : 0);
const byDate = (a, b) => (a.date || '9999').localeCompare(b.date || '9999');
const ref = (f) => f.id || `record ${f.index + 1}`;

function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v !== 'string' || !v.trim()) return null;
  const n = Number(v.replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

// Accepts YYYY-MM-DD and DD/MM/YYYY (or DD-MM-YYYY). Returns ISO or null.
function toISO(v) {
  const s = text(v);
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  let y, mo, d;
  if (m) [, y, mo, d] = m.map(Number);
  else if ((m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/))) [, d, mo, y] = m.map(Number);
  else return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  const valid = dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  return valid ? dt.toISOString().slice(0, 10) : null;
}

function fyStart(v) {
  const m = text(v).match(/^(\d{4})\s*[-–]\s*(\d{2}|\d{4})$/);
  if (!m) return null;
  const y = Number(m[1]);
  return Number(m[2]) % 100 === (y + 1) % 100 && y >= 1900 ? y : null;
}

// Issues with the same title are merged, so huge bad inputs stay readable.
function collector() {
  const map = new Map();
  const add = (severity, title, rawDetail, howHandled) => {
    const hit = map.get(title);
    if (!hit) map.set(title, { severity, title, howHandled, details: [rawDetail], count: 1 });
    else {
      hit.count += 1;
      if (hit.details.length < 8) hit.details.push(rawDetail);
    }
  };
  const list = () =>
    [...map.values()]
      .map(({ details, count, ...a }) => ({
        ...a,
        count,
        rawDetail: details.join('; ') + (count > details.length ? `; and ${count - details.length} more` : ''),
      }))
      .sort((a, b) => RANK[a.severity] - RANK[b.severity]);
  return { add, list };
}

const emptyResult = (anomalies) => ({
  meta: {
    companyName: null,
    incorporationDate: null,
    currentDirectors: [],
    fundingRaisedInr: null,
    latest: null,
    summary: 'No usable filing data was found. Check the input file and the listed issues.',
  },
  financials: [],
  timeline: [],
  anomalies,
});

function readInput(input, maxFilings, add) {
  let data = input;
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input.replace(/^\uFEFF/, ''));
    } catch (e) {
      add('high', 'Invalid JSON', e.message, 'Nothing was parsed.');
      return null;
    }
  }
  if (Array.isArray(data)) data = { filings: data };
  if (!isObj(data) || !Array.isArray(data.filings) || !data.filings.length) {
    add('high', 'No filings found', 'Expected a non-empty "filings" array.', 'Returned an empty result.');
    return null;
  }
  if (data.filings.length > maxFilings) {
    add('high', 'Input too large', `${data.filings.length} records.`, `Only the first ${maxFilings} were read.`);
  }
  return { company: text(data.company), note: text(data.note), raw: data.filings.slice(0, maxFilings) };
}

function clean(raw, today, add) {
  const seen = new Set();
  const ids = new Map();
  const out = [];
  let previous = '';
  raw.forEach((r, index) => {
    if (!isObj(r)) {
      add('medium', 'Unreadable record', `record ${index + 1}`, 'Skipped.');
      return;
    }
    const f = { ...r, index, id: text(r.id), form: text(r.form) || 'Unknown', date: toISO(r.filed) };
    if (!f.id) add('medium', 'Filing without ID', ref(f), 'Kept, referenced by position.');
    if (!f.date) add('medium', 'Missing or invalid filing date', `${ref(f)}: ${text(r.filed) || 'blank'}`, 'Kept, listed last.');
    else {
      if (text(r.filed) !== f.date) add('info', 'Inconsistent date format', `${ref(f)}: ${text(r.filed)}`, 'Converted to YYYY-MM-DD.');
      if (f.date > today) add('high', 'Filing dated in the future', `${ref(f)}: ${f.date}`, 'Kept, check the source.');
      if (f.date < previous) add('info', 'Records not in date order', `${ref(f)}: ${f.date}`, 'Sorted by date.');
      previous = f.date;
    }
    const key = JSON.stringify(Object.keys(r).sort().map((k) => [k, k === 'filed' && f.date ? f.date : r[k]]));
    if (seen.has(key)) {
      add('medium', 'Duplicate filing', ref(f), 'Counted once.');
      return;
    }
    seen.add(key);
    if (f.id && ids.has(f.id)) add('high', 'Same ID, different content', f.id, 'Both kept, check the source.');
    ids.set(f.id, true);
    out.push(f);
  });
  return out.sort(byDate);
}

function buildAccounts(filings, currentFY, add) {
  const years = new Map();
  const units = new Set();
  for (const f of filings) {
    if (f.form !== 'Accounts') continue;
    const y = fyStart(f.financial_year);
    if (y === null || y >= currentFY) {
      add('high', 'Accounts with unusable financial year', `${ref(f)}: ${text(f.financial_year) || 'blank'}`, 'Left out of financials.');
      continue;
    }
    const unit = text(f.unit).toLowerCase().replace(/^(rupee|lakh|crore)$/, '$1s');
    const factor = Object.prototype.hasOwnProperty.call(TO_LAKHS, unit) ? TO_LAKHS[unit] : null;
    if (factor === null) add('high', 'Missing or unknown unit', `${ref(f)}: "${unit}"`, 'Figures left blank, not guessed.');
    else units.add(unit);
    const convert = (field) => {
      const n = num(f[field]);
      if (n === null) add('medium', 'Missing or non-numeric figure', `${ref(f)}: ${field}`, 'Left blank.');
      return n === null || factor === null ? null : round(n * factor);
    };
    const row = {
      y,
      filingId: ref(f),
      date: f.date,
      revised: /revis|restat|amend/i.test(text(f.note)),
      revenueLakhs: convert('revenue'),
      profitLakhs: convert('profit'),
    };
    if (!years.has(y)) years.set(y, []);
    years.get(y).push(row);
  }
  if (units.size > 1) add('info', 'Mixed units', [...units].join(', '), 'Converted to ₹ lakhs.');

  const chosen = new Map();
  for (const [y, rows] of years) {
    rows.sort((a, b) => a.revised - b.revised || (a.date || '').localeCompare(b.date || ''));
    const pick = rows[rows.length - 1];
    const older = rows.slice(0, -1);
    if (older.length) {
      const detail = rows.map((r) => `${r.filingId}: revenue ${r.revenueLakhs}, profit ${r.profitLakhs}`).join(' → ');
      if (pick.revised) add('medium', `Revised accounts for FY ${fyLabel(y)}`, detail, `Used ${pick.filingId}.`);
      else add('high', `Conflicting accounts for FY ${fyLabel(y)}`, detail, `Used the latest, ${pick.filingId}; none is marked revised.`);
    }
    chosen.set(y, { ...pick, supersedes: older.map((r) => r.filingId), status: 'reported' });
  }
  return chosen;
}

// Flags a year whose revenue only makes sense in a different unit than its neighbours.
function checkUnits(chosen, autoFix, add) {
  const rows = [...chosen.values()].filter((r) => r.revenueLakhs > 0).sort((a, b) => a.y - b.y);
  const found = [];
  rows.forEach((row, i) => {
    const near = [...rows.slice(Math.max(0, i - 2), i), ...rows.slice(i + 1, i + 3)]
      .map((r) => r.revenueLakhs)
      .sort((a, b) => a - b);
    if (near.length < 2) return;
    const mid = Math.floor(near.length / 2);
    const median = near.length % 2 ? near[mid] : (near[mid - 1] + near[mid]) / 2;
    const ratio = row.revenueLakhs / median;
    if (ratio >= 0.05 && ratio <= 20) return;
    const factor = [100, 0.01, 1e-5].find((k) => ratio * k >= 0.2 && ratio * k <= 5);
    if (factor) found.push({ row, factor });
  });
  for (const { row, factor } of found) {
    const fixed = {
      revenueLakhs: round(row.revenueLakhs * factor),
      profitLakhs: row.profitLakhs === null ? null : round(row.profitLakhs * factor),
    };
    add(
      'high',
      `Suspected unit error in FY ${fyLabel(row.y)}`,
      `${row.filingId}: revenue reads ₹${row.revenueLakhs} lakh; ₹${fixed.revenueLakhs} lakh fits nearby years.`,
      autoFix ? `Multiplied revenue and profit by ${factor}.` : 'Shown as filed, flagged, and excluded from growth.'
    );
    if (autoFix) Object.assign(row, { asFiled: { revenueLakhs: row.revenueLakhs, profitLakhs: row.profitLakhs }, ...fixed, status: 'fixed' });
    else Object.assign(row, { suggested: fixed, status: 'suspect' });
    chosen.set(row.y, row);
  }
}

// One entry per year from incorporation to the last year that is reported or overdue.
function fillYears(chosen, filings, incorporated, today, add) {
  const currentFY = fyOfDate(today);
  const returns = new Set(filings.filter((f) => f.form === 'Annual return').map((f) => fyStart(f.financial_year)));
  let first = incorporated ? fyOfDate(incorporated) : null;
  for (const y of [...chosen.keys(), ...returns]) if (y !== null && (first === null || y < first)) first = y;
  if (first === null) return [];
  first = Math.max(first, 1900);
  const isDue = (y, kind) => today > (EXTENDED[y]?.[kind] || `${y + 1}-${kind === 'accounts' ? '10-30' : '11-29'}`);
  const out = [];
  for (let y = first; y < currentFY; y++) {
    const fy = fyLabel(y);
    const row = chosen.get(y);
    if (row) {
      const { y: _y, date: _d, ...rest } = row;
      out.push({ fy, ...rest });
    } else if (isDue(y, 'accounts')) {
      out.push({ fy, revenueLakhs: null, profitLakhs: null, filingId: null, status: 'missing' });
      add('high', 'Missing accounts', `FY ${fy}`, 'Added an empty year; no interpolation.');
    } else add('info', 'Accounts not yet due', `FY ${fy}`, 'Not treated as missing.');
    if (!returns.has(y)) {
      if (isDue(y, 'return')) add('medium', 'Missing annual returns', `FY ${fy}`, 'Shareholder count not carried into these years.');
      else add('info', 'Annual return not yet due', `FY ${fy}`, 'Not treated as missing.');
    }
  }
  return out;
}

function buildDirectors(filings, add) {
  const directors = new Set();
  const changes = new Map();
  for (const f of filings) {
    if (f.form === 'Incorporation') {
      if (Array.isArray(f.directors)) f.directors.map(text).filter(Boolean).forEach((d) => directors.add(d));
      else add('medium', 'Directors missing at incorporation', ref(f), 'List built from later changes only.');
      continue;
    }
    const joined = f.form === 'Director joined';
    if (!joined && f.form !== 'Director left') continue;
    const name = text(f.name);
    if (!name) {
      add('medium', 'Director change without a name', ref(f), 'Ignored.');
      continue;
    }
    if (joined) directors.add(name);
    else if (!directors.delete(name)) add('medium', 'Departing director was never listed', `${ref(f)}: ${name}`, 'No change to the list.');
    changes.set(f.date, (changes.get(f.date) || new Set()).add(f.form));
  }
  for (const [date, forms] of changes) {
    if (forms.size > 1) add('info', 'Director joined and left on one date', date || 'unknown date', 'Not described as a replacement; dates are filing dates.');
  }
  return [...directors];
}

function checkLoans(filings, add) {
  const open = new Map();
  const unmatched = [];
  const key = (f) => `${text(f.lender)}|${num(f.amount_inr)}`;
  for (const f of filings) {
    if (f.form === 'Loan registered') {
      if (!open.has(key(f))) open.set(key(f), []);
      open.get(key(f)).push(f);
    } else if (f.form === 'Loan repaid' && !open.get(key(f))?.shift()) unmatched.push(f);
  }
  for (const f of unmatched) {
    const later = open.get(key(f))?.shift();
    if (later) add('high', 'Loan repaid before it was registered', `${ref(f)} (${f.date}) vs ${ref(later)} (${later.date})`, 'Loan status treated as unclear.');
    else add('medium', 'Repayment without a registration', ref(f), 'Shown in the timeline only.');
  }
}

function buildTimeline(filings, financials) {
  const used = new Set(financials.map((r) => r.filingId));
  const money = (v) => (num(v) === null ? 'an unstated amount' : `₹${inr(num(v))}`);
  return filings.map((f) => {
    const fy = fyStart(f.financial_year);
    let title = f.form;
    let detail = '';
    if (f.form === 'Incorporation') title = 'Company incorporated';
    else if (f.form === 'Accounts') {
      title = `Accounts filed${fy === null ? '' : ` for FY ${fyLabel(fy)}`}`;
      if (!used.has(ref(f))) detail = 'Superseded or not used';
    } else if (f.form === 'Annual return') detail = num(f.shareholders) === null ? '' : `${num(f.shareholders)} shareholders`;
    else if (f.form === 'Share allotment') detail = `${num(f.shares) === null ? 'Shares' : `${inr(num(f.shares))} shares`} allotted for ${money(f.raised_inr)}`;
    else if (f.form.startsWith('Loan')) detail = `${text(f.lender) || 'Unnamed lender'}, ${money(f.amount_inr)}`;
    else if (f.form.startsWith('Director')) detail = text(f.name);
    return { date: f.date, fy: fy === null ? null : fyLabel(fy), type: f.form, title, detail, filingId: ref(f) };
  });
}

function summarise(name, incorporated, financials, anomalies) {
  const known = financials.filter((r) => r.revenueLakhs !== null);
  const latest = known[known.length - 1];
  const who = `${name || 'This company'}${incorporated ? `, incorporated in ${incorporated.slice(0, 4)},` : ''}`;
  const high = anomalies.filter((a) => a.severity === 'high').length;
  const caveat = high ? `check the ${high} high-severity data ${high === 1 ? 'issue' : 'issues'} before relying on this` : 'no high-severity data issues were found';
  if (!latest) return { latest: null, summary: `${who} has no usable revenue figures in this data. Please ${high ? caveat : 'check the source filings'}.` };

  const p = latest.profitLakhs;
  const result = p === null ? '' : p < 0 ? ` and a loss of ₹${inr(p)} lakh` : ` and a profit of ₹${inr(p)} lakh`;
  const first = `${who} reported revenue of ₹${inr(latest.revenueLakhs)} lakh${result} in FY ${latest.fy}${latest.status === 'suspect' ? ' (unit unverified)' : ''}.`;

  const prior = known.slice(0, -1).filter((r) => r.status !== 'suspect' && r.revenueLakhs > 0).pop();
  let second = `${caveat[0].toUpperCase()}${caveat.slice(1)}.`;
  if (prior && latest.status !== 'suspect') {
    const pct = Math.round((latest.revenueLakhs / prior.revenueLakhs - 1) * 100);
    second = `Revenue is ${pct < 0 ? 'down' : 'up'} ${Math.abs(pct)}% from FY ${prior.fy}; ${caveat}.`;
  }
  return { latest: { fy: latest.fy, revenueLakhs: latest.revenueLakhs, profitLakhs: p, status: latest.status }, summary: `${first} ${second}` };
}

export function parseFilings(input, options) {
  const issues = collector();
  const { add } = issues;
  try {
    const { autoFixUnitTypo = false, asOf = new Date(), maxFilings = 10000 } = options || {};
    const when = new Date(asOf);
    const today = (Number.isNaN(when.getTime()) ? new Date() : when).toISOString().slice(0, 10);
    const data = readInput(input, maxFilings, add);
    if (!data) return emptyResult(issues.list());

    if (!data.company) add('medium', 'Company name missing', 'No "company" field.', 'Shown as "This company".');
    if (data.note) add('info', 'Note on the source file', data.note, 'Show this to users.');
    const filings = clean(data.raw, today, add);

    const incorporated = filings.find((f) => f.form === 'Incorporation')?.date || null;
    if (!incorporated) add('medium', 'Incorporation date unknown', 'No dated incorporation filing.', 'Years start from the first filing.');
    else if (incorporated.slice(5) !== '04-01') add('info', 'First financial year is a part year', incorporated, 'Do not compare its growth like-for-like.');

    const chosen = buildAccounts(filings, fyOfDate(today), add);
    checkUnits(chosen, autoFixUnitTypo === true, add);
    const financials = fillYears(chosen, filings, incorporated, today, add);
    const currentDirectors = buildDirectors(filings, add);
    checkLoans(filings, add);
    for (const f of filings) {
      if (f.form === 'Share allotment') add('info', 'Share face value and class not stated', ref(f), 'Ownership and paid-up capital not calculated.');
    }
    for (const r of financials) {
      if (r.profitLakhs < 0) add('info', 'Loss-making year', `FY ${r.fy}`, 'Kept as a negative value.');
    }

    const raised = filings.filter((f) => f.form === 'Share allotment').map((f) => num(f.raised_inr)).filter((n) => n !== null);
    const fundingRaisedInr = raised.length ? raised.reduce((a, b) => a + b, 0) : null;
    const anomalies = issues.list();
    const { latest, summary } = summarise(data.company, incorporated, financials, anomalies);
    return {
      meta: { companyName: data.company || null, incorporationDate: incorporated, currentDirectors, fundingRaisedInr, latest, summary },
      financials,
      timeline: buildTimeline(filings, financials),
      anomalies,
    };
  } catch (e) {
    add('high', 'Parser error', String(e?.message || e), 'Returned an empty result.');
    return emptyResult(issues.list());
  }
}

export default parseFilings;
