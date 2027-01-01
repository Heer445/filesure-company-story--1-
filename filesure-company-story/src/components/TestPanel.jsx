import { useState } from 'react';
import { DEFAULT_SOURCE, TEST_CASES } from '../utils/sampleCases';

const MAX_BYTES = 5 * 1024 * 1024;
const button = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50';

export default function TestPanel({ onLoad }) {
  const [pasted, setPasted] = useState('');
  const [error, setError] = useState('');

  const load = (source) => {
    setError('');
    onLoad(source);
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_BYTES) return setError('That file is over 5 MB. Choose a smaller one.');
    try {
      load({ label: file.name, input: await file.text() });
    } catch {
      setError('The file could not be read. Try choosing it again.');
    }
  };

  return (
    <div id="test-panel" className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap gap-2">
        {TEST_CASES.map((c) => (
          <button key={c.button} type="button" className={button} onClick={() => load(c.source())}>{c.button}</button>
        ))}
      </div>
      <label className="block text-sm font-medium">
        Paste filing JSON
        <textarea
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          rows={6}
          spellCheck={false}
          placeholder='{ "company": "...", "filings": [ ... ] }'
          className="mt-2 w-full rounded-lg border border-slate-300 p-3 font-mono text-xs font-normal"
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={button} disabled={!pasted.trim()} onClick={() => load({ label: 'Pasted JSON', input: pasted })}>
          Load pasted JSON
        </button>
        <label className="text-sm text-slate-600">
          Or upload a file <input type="file" accept=".json,application/json" onChange={upload} className="max-w-full text-sm" />
        </label>
        <button type="button" className={`${button} sm:ml-auto`} onClick={() => { setPasted(''); load(DEFAULT_SOURCE); }}>
          Reset to Tarangini
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <p className="text-xs text-slate-500">Data stays in your browser.</p>
    </div>
  );
}
