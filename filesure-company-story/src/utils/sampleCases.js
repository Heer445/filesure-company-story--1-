import defaultData from '../data/filings.json';

function longData() {
  const filings = [{ id: 'L0', form: 'Incorporation', filed: '1996-04-01', directors: ['Test Director A'] }];
  for (let y = 1996; y <= 2025; y++) {
    const i = y - 1996;
    const add = (form, filed, extra) => filings.push({ id: `L${filings.length}`, form, filed, ...extra });
    add('Director joined', `${y}-06-01`, { name: `Test Director ${i + 1}` });
    if (i % 2) add('Director left', `${y}-07-01`, { name: `Test Director ${i}` });
    if (y !== 2010) {
      add('Accounts', `${y + 1}-10-20`, {
        financial_year: `${y}-${String((y + 1) % 100).padStart(2, '0')}`,
        unit: 'lakhs', revenue: 50 + i * 12, profit: i % 7 === 3 ? -8 : 4 + i,
      });
    }
    add('Annual return', `${y + 1}-11-20`, { financial_year: `${y}-${String((y + 1) % 100).padStart(2, '0')}`, shareholders: 2 + i });
    add('Share allotment', `${y}-08-01`, { shares: 100, raised_inr: 100000 });
  }
  return { company: 'Long History Test Company With A Deliberately Very Long Name Private Limited', note: 'Generated test data.', filings };
}

export const DEFAULT_SOURCE = { label: 'Tarangini Packaging Private Limited', input: defaultData };

export const TEST_CASES = [
  { button: 'Default company', source: () => DEFAULT_SOURCE },
  { button: 'Empty data', source: () => ({ label: 'Empty data', input: { filings: [] } }) },
  { button: 'Broken JSON', source: () => ({ label: 'Broken JSON', input: '{ "company": "Broken", "filings": [' }) },
  { button: 'Very long data (100+ filings)', source: () => ({ label: 'Very long data', input: longData() }) },
];
