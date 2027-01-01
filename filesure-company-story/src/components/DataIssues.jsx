import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import Section from './Section';

const STYLE = {
  high: { Icon: AlertCircle, color: 'text-rose-700', label: 'High' },
  medium: { Icon: AlertTriangle, color: 'text-amber-700', label: 'Medium' },
  info: { Icon: Info, color: 'text-slate-500', label: 'Info' },
};

export default function DataIssues({ anomalies }) {
  return (
    <Section id="issues" title="Data quality and issues found">
      {anomalies.length === 0 && <p className="text-slate-500">No issues found.</p>}
      <ul className="grid gap-4 sm:grid-cols-2">
        {anomalies.map((a) => {
          const { Icon, color, label } = STYLE[a.severity] || STYLE.info;
          return (
            <li key={a.title} className="rounded-lg border border-slate-200 p-4">
              <p className={`flex items-center gap-1.5 text-xs font-medium ${color}`}>
                <Icon size={14} aria-hidden="true" />
                {label}{a.count > 1 && `, ${a.count} records`}
              </p>
              <h3 className="mt-2 font-semibold">{a.title}</h3>
              <p className="mt-1 break-words text-sm text-slate-600">{a.rawDetail}</p>
              <p className="mt-3 text-sm"><span className="font-medium">What we did: </span>{a.howHandled}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
