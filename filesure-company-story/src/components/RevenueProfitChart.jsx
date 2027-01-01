import { Bar, CartesianGrid, Cell, ComposedChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Section from './Section';
import { lakhs } from '../utils/format';

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-sm">
      <p className="font-semibold">FY {r.fy}</p>
      {r.status === 'missing' ? (
        <p className="text-slate-500">Accounts missing</p>
      ) : (
        <>
          <p>Revenue: {lakhs(r.revenueLakhs)}</p>
          <p>Profit: {lakhs(r.profitLakhs)}</p>
          {r.status === 'suspect' && <p className="text-amber-700">Unit looks wrong</p>}
          {r.status === 'fixed' && <p className="text-blue-700">Unit corrected by the app</p>}
          {r.revised && <p className="text-slate-500">Revised accounts</p>}
        </>
      )}
    </div>
  );
}

export default function RevenueProfitChart({ rows, autoFix, onToggle }) {
  const doubtful = rows.filter((r) => r.status === 'suspect' || r.status === 'fixed');
  const missing = rows.filter((r) => r.status === 'missing');

  const toggle = doubtful.length > 0 && (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
      <input type="checkbox" role="switch" className="peer sr-only" checked={autoFix} onChange={(e) => onToggle(e.target.checked)} />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:bg-blue-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2" />
      Auto-correct suspected unit error (FY {doubtful.map((r) => r.fy).join(', ')})
    </label>
  );

  return (
    <Section title="Revenue and profit (₹ lakhs)" action={toggle}>
      {rows.length === 0 ? (
        <p className="text-slate-500">No yearly accounts to chart.</p>
      ) : (
        <>
          <div className="mb-3 flex gap-4 text-sm text-slate-600">
            {[['bg-slate-800', 'Revenue'], ['bg-emerald-500', 'Profit or loss'], ['bg-amber-400', 'Unverified']].map(([c, t]) => (
              <span key={t} className="flex items-center gap-1.5"><i className={`h-2.5 w-2.5 rounded-sm ${c}`} />{t}</span>
            ))}
          </div>
          <div className="overflow-x-auto">
            <div className="h-80" style={{ minWidth: rows.length * 64 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="fy" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} interval={0} />
                  <YAxis width={44} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  {missing.map((r) => (
                    <ReferenceArea key={r.fy} x1={r.fy} x2={r.fy} fill="#f1f5f9" stroke="#94a3b8" strokeDasharray="4 4"
                      label={{ value: 'Missing', fontSize: 11, fill: '#64748b' }} />
                  ))}
                  <ReferenceLine y={0} stroke="#64748b" />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="revenueLakhs" fill="#1e293b" isAnimationActive={false}>
                    {rows.map((r) => <Cell key={r.fy} fill={r.status === 'suspect' ? '#fbbf24' : '#1e293b'} />)}
                  </Bar>
                  <Bar dataKey="profitLakhs" fill="#10b981" isAnimationActive={false}>
                    {rows.map((r) => (
                      <Cell key={r.fy} fill={r.status === 'suspect' ? '#fbbf24' : r.profitLakhs < 0 ? '#e11d48' : '#10b981'} />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
          {doubtful.map((r) => (
            <p key={r.fy} className="mt-4 text-sm text-slate-600">
              {r.status === 'suspect'
                ? `FY ${r.fy} is shown as filed (${lakhs(r.revenueLakhs)} revenue), so its bar is barely visible. Corrected, it would be ${lakhs(r.suggested.revenueLakhs)}.`
                : `FY ${r.fy} is corrected to ${lakhs(r.revenueLakhs)}. The filing says ${lakhs(r.asFiled.revenueLakhs)}.`}
            </p>
          ))}
        </>
      )}
    </Section>
  );
}
