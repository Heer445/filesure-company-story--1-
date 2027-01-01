import { day, lakhs } from '../utils/format';

function Metric({ label, value, hint, href }) {
  const Tag = href ? 'a' : 'div';
  return (
    <Tag href={href} className={`bg-white p-4 sm:p-5 ${href ? 'hover:bg-slate-50' : ''}`}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </Tag>
  );
}

export default function StoryHeader({ meta, anomalies, note }) {
  const { latest, currentDirectors, fundingRaisedInr } = meta;
  const count = (s) => anomalies.filter((a) => a.severity === s).length;
  const period = latest ? `FY ${latest.fy}${latest.status === 'suspect' ? ', unit unverified' : ''}` : 'No accounts';

  return (
    <header className="space-y-6">
      {note && <p className="text-sm text-amber-800">{note}</p>}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">{meta.companyName || 'Unnamed company'}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Incorporated {day(meta.incorporationDate)}. Current status is not stated in these filings.
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Directors: {currentDirectors.slice(0, 6).join(', ') || 'none listed'}
          {currentDirectors.length > 6 && ` and ${currentDirectors.length - 6} more`}
        </p>
      </div>
      <p className="max-w-2xl text-lg leading-relaxed text-slate-800">{meta.summary}</p>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 lg:grid-cols-4">
        <Metric label="Latest revenue" value={lakhs(latest?.revenueLakhs)} hint={period} />
        <Metric label="Latest profit" value={lakhs(latest?.profitLakhs)} hint={period} />
        <Metric
          label="Funding raised"
          value={lakhs(fundingRaisedInr === null ? null : fundingRaisedInr / 1e5)}
          hint="Share allotments in this data"
        />
        <Metric
          label="Data warnings"
          value={count('high') + count('medium')}
          hint={`${count('high')} high, ${count('medium')} medium`}
          href="#issues"
        />
      </div>
    </header>
  );
}
