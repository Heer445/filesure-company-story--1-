import { useMemo, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { parseFilings } from './utils/parseFilings';
import { DEFAULT_SOURCE } from './utils/sampleCases';
import StoryHeader from './components/StoryHeader';
import RevenueProfitChart from './components/RevenueProfitChart';
import YearStory from './components/YearStory';
import DataIssues from './components/DataIssues';
import TestPanel from './components/TestPanel';

export default function App() {
  const [source, setSource] = useState({ ...DEFAULT_SOURCE, version: 0 });
  const [autoFix, setAutoFix] = useState(false);
  const [open, setOpen] = useState(false);
  const data = useMemo(() => parseFilings(source.input, { autoFixUnitTypo: autoFix }), [source, autoFix]);

  const load = (next) => {
    setAutoFix(false);
    setSource((old) => ({ ...next, version: old.version + 1 }));
  };
  const usable = data.timeline.length > 0;
  const note = data.anomalies.find((a) => a.title === 'Note on the source file')?.rawDetail;

  return (
    <div className="min-h-screen break-words bg-slate-50 text-slate-900 antialiased">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="min-w-0 truncate text-sm text-slate-500">Showing: {source.label}</p>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="test-panel"
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
          >
            <FlaskConical size={15} aria-hidden="true" />
            Test data
          </button>
        </div>
      </div>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-10">
        {/* Kept mounted so pasted text survives closing the panel */}
        <div hidden={!open}>
          <TestPanel onLoad={load} />
        </div>
        <div key={source.version} className="space-y-6 sm:space-y-10">
          {usable ? (
            <>
              <StoryHeader meta={data.meta} anomalies={data.anomalies} note={note} />
              <RevenueProfitChart rows={data.financials} autoFix={autoFix} onToggle={setAutoFix} />
              <YearStory financials={data.financials} timeline={data.timeline} />
            </>
          ) : (
            <div role="status" className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <h1 className="text-xl font-semibold">No story to show yet</h1>
              <p className="mx-auto mt-2 max-w-md text-slate-600">
                Check the issue below, then open Test data to load another file or reset to the default company.
              </p>
            </div>
          )}
          <DataIssues anomalies={data.anomalies} />
        </div>
      </main>
    </div>
  );
}
