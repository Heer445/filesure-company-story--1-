# FileSure Company Story

FileSure Company Story turns a company's Indian MCA filing data (JSON) into a one-minute story for business owners, CAs and lawyers. It shows key figures, a revenue and profit chart, a year-by-year timeline and the data problems found along the way.

> The sample company, Tarangini Packaging Private Limited, and all its figures are made up.

- **Live demo:** [add link](ADD_LIVE_DEMO_URL)
- **Walkthrough video:** [add link](ADD_VIDEO_URL)

## Data issues in `filings.json`

| Issue | How the app handles it |
|---|---|
| **Suspected unit error:** FY 2023-24 revenue reads ₹8.91 lakh, but ₹891 lakh fits the other years | Shows it as filed, flags it and does not use it as a base for growth. A toggle applies the correction. |
| **Mixed units:** rupees, lakhs and crores | Converts all yearly figures to ₹ lakhs. |
| **Duplicate filing:** S1081 appears twice, with different date formats | Normalises the date and counts the filing once. |
| **Revised accounts:** FY 2021-22 has two versions (S1166 and S1171) | Uses the revised S1171 and reports the change. |
| **Impossible loan dates:** repayment (2019) is dated before registration (2020) | Flags it as high severity and treats the loan status as unclear. |
| **Missing accounts:** none for FY 2020-21 | Marks the year as missing, with no interpolation. |
| **Missing annual returns:** FY 2018-19 to 2021-22, 2023-24 and 2024-25 | Flags the gap and does not carry shareholder counts into those years. |

The app also lists smaller notes, such as the part first year and the loss-making years.

## Tech stack

React 19, Vite 6, Tailwind CSS 4, Recharts and Lucide icons.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open the local address that Vite prints.
