import { useState } from 'react';
import Section from './Section';
import { day, lakhs } from '../utils/format';

const fyOf = (iso) => {
  const y = Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 4 ? 1 : 0);
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
};

function sentence(row, prev) {
  if (!row) return null;
  if (row.status === 'missing') return 'No accounts for this year are in the data.';
  if (row.status === 'suspect') return `Revenue is filed as ${lakhs(row.revenueLakhs)}, which looks like a unit error.`;
  if (row.revenueLakhs === null) return 'Accounts were filed, but revenue cannot be read.';
  const p = row.profitLakhs;
  let text = `Revenue was ${lakhs(row.revenueLakhs)}`;
  if (p !== null) text += p < 0 ? `, with a loss of ${lakhs(-p)}` : `, with a profit of ${lakhs(p)}`;
  if (prev?.revenueLakhs > 0 && prev.status !== 'suspect') {
    const pct = Math.round((row.revenueLakhs / prev.revenueLakhs - 1) * 100);
    text += `. Revenue ${pct < 0 ? 'fell' : 'rose'} ${Math.abs(pct)}% on the year before`;
  }
  return `${text}.`;
}

export default function YearStory({ financials, timeline }) {
  const [showAll, setShowAll] = useState(false);
  const events = timeline.map((e) => ({ ...e, year: e.fy || (e.date ? fyOf(e.date) : 'Undated') }));
  const years = [...new Set([...financials.map((r) => r.fy), ...events.map((e) => e.year)])].sort();

  const long = years.length > 12;
  const shown = long && !showAll ? years.slice(-10) : years;

  return (
    <Section title="Year-by-year story">
      {long && (
        <button type="button" onClick={() => setShowAll(!showAll)} className="mb-6 text-sm font-medium text-blue-700 hover:underline">
          {showAll ? 'Show the latest 10 years' : `Show all ${years.length} years`}
        </button>
      )}
      <ol className="border-l border-slate-200">
        {shown.map((year) => {
          const i = financials.findIndex((r) => r.fy === year);
          const line = sentence(financials[i], financials[i - 1]);
          const inYear = events.filter((e) => e.year === year);
          return (
            <li key={year} className="relative pb-8 pl-6 last:pb-0">
              <span className={`absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full ${financials[i]?.status === 'missing' ? 'border border-slate-400 bg-white' : 'bg-slate-800'}`} />
              <h3 className="font-semibold">{year === 'Undated' ? year : `FY ${year}`}</h3>
              {line && <p className="mt-1 leading-relaxed text-slate-700">{line}</p>}
              <ul className="mt-2 space-y-1 text-sm text-slate-500">
                {inYear.slice(0, 6).map((e, k) => (
                  <li key={`${e.filingId}-${k}`}>
                    <span className="text-slate-700">{e.title}</span>
                    {e.detail && `: ${e.detail}`}
                    <span className="block text-xs">Filed {day(e.date)}, {e.filingId}</span>
                  </li>
                ))}
                {inYear.length > 6 && <li>And {inYear.length - 6} more filings this year.</li>}
              </ul>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
