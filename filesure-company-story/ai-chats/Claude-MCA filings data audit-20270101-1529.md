# MCA filings data audit

**Created:** 12/30/2026 11:35:15  
**Updated:** 12/30/2026 12:12:19  
**Exported:** 1/1/2027 15:29:11  
**Link:** [https://claude.ai/chat/6b61d251-4251-3a78-80bd-7cf7cea9d61b](https://claude.ai/chat/6b61d251-4251-3a78-80bd-7cf7cea9d61b)  

## User:

> 12/30/2026 11:35:16

> File: filings.json

I am building a single-page React + Tailwind + Recharts web app for a platform like FileSure.in that turns Indian MCA company filings into a 1-minute story for business owners, CAs, and lawyers.
Before writing any code, inspect `filings.json` carefully and list:

1. Every data anomaly, inconsistency, missing record, or trap you find.
2. A clean file architecture (separating data parsing/validation from UI components).

Wait for my confirmation before writing code.

## Assistant:

> 12/30/2026 11:35:52

> Checking the filing dates for gaps and late returns.
>
> - Checking the filing dates for gaps and late returns.
> - **Done**

I'll check the records against each other first, along with the current filing deadlines, since those affect what counts as missing.

> Checking the percentage changes against each other.
>
> - Read frontend design guidance
> - MCA AOC-4 MGT-7 due date extension FY 2025-26
> - Checking the filing deadlines against the due dates.
> - Updating memory
> - Checking the percentage changes against each other.
> - **Done**

I found 19 records, which are 18 unique filings. The data is marked as made up, and I haven't written any code.

## 1. Anomalies and traps

**Would make the story wrong**

1. **FY2023-24 has a likely unit error.** It says revenue 8.91 and profit 0.77 in *lakhs*. Taken literally, revenue falls 98.6% and then grows 126 times. In crores (₹891 lakh) it fits the trend, and the profit margin (8.6%) matches the neighbouring years (8.5% and 9.1%). I'd flag it as "probably crores" and not silently correct it.
2. **Units are mixed.** FY2016-17 is in rupees, FY2022-23 in crores and the rest in lakhs.
3. **S1081 appears twice**, with the same figures but dates written as `29/10/2019` and `2019-10-29`. The first format can also break `new Date()`.
4. **FY2021-22 has two sets of accounts.** S1171, marked "Revised", changes revenue from 402.9 to 412.9 lakh and profit from 31.5 to 29.8 lakh. It should win, with the change shown.
5. **The loan is repaid before it is registered.** Repayment (S1190) is dated 2019-06-30 and registration (S1102) 2020-01-20. Its ID sits between filings from December 2022 and October 2023, so the date may be wrong. It could also be an earlier loan whose registration is missing. The app shouldn't say whether this loan is still open.

**Gaps**

6. **FY2020-21 accounts are missing.** There should be no interpolation, and the change from 198.3 to 412.9 lakh mustn't be labelled year-on-year.
7. **Annual returns are missing** for FY2018-19 to 2021-22, 2023-24 and 2024-25. The latest shareholder count (5) is as of FY2022-23.
8. **FY2025-26 is absent but not yet late.** MCA extended the no-additional-fee dates to 31 December 2026 for AOC-4 (accounts) and 31 January 2027 for MGT-7 (annual return). The app shouldn't call it a default.

**Easy to misread**

9. **FY2016-17 is a part year** (incorporated 11 July 2016), so the 424% growth in FY2017-18 isn't like-for-like.
10. **Losses occur** in FY2016-17 and FY2019-20, so charts need a zero line and growth percentages need care around negative profit.
11. **The share allotment has no face value or class.** ₹45 lakh for 15,000 shares is ₹300 a share, but ownership or new paid-up capital can't be worked out. `raised_inr` shouldn't be added to `capital_inr`.
12. **Director changes carry only filing dates.** Arvind Rao leaving and Farah Khan joining on the same date doesn't prove she replaced him.
13. **Order isn't reliable.** The array isn't strictly chronological, and S1129 was filed after S1130.
14. **The extract is thin.** There's no CIN, balance sheet or definition of "profit" (before or after tax), so the app can't make claims about debt, net worth or compliance.

## 2. File architecture

I suggest Vite with TypeScript:

```
src/
  data/filings.json          # untouched source
  domain/
    types.ts                 # raw and clean types
    parse.ts                 # dates, units to whole rupees
    dedupe.ts                # duplicates and revisions
    validate.ts              # anomalies and gaps, returned as issues
    timeline.ts              # yearly series, events, directors
    story.ts                 # plain-English sentences from clean data
    *.test.ts
  hooks/useCompanyStory.ts   # the only link between data and UI
  components/
    StoryHeader.tsx
    Headlines.tsx
    RevenueProfitChart.tsx
    EventTimeline.tsx
    DataIssues.tsx
    SourceTag.tsx            # filing ID behind each claim
  utils/format.ts            # ₹ lakh and crore display
  App.tsx
```

Everything in `domain/` is plain TypeScript with no React, so it can be tested on its own.

**Defaults I'd use:** show FY2023-24 as filed, visibly flagged and left out of growth headlines, with the likely crore value in a note. Leave FY2020-21 as a gap in the chart, and write the story from fixed templates so every number traces to a filing.

Shall I go ahead with these, or would you change any?

---

**Sources:**

- [Govt extends deadlines for companies to file statements and annual returns for FY26](https://zeenews.india.com/economy/govt-extends-deadlines-for-companies-to-file-statements-and-annual-returns-for-fy26-3076972.html)
- [Govt extends deadlines for FY26 annual filing, waives additional fees for companies](https://www.thehansindia.com/business/govt-extends-deadlines-for-fy26-annual-filing-waives-additional-fees-for-companies-1135578)
- [Govt extends deadlines for cos to file annual financial statements, returns](https://www.business-standard.com/industry/news/govt-extends-deadlines-for-cos-to-file-annual-financial-statements-returns-126102500402_1.html)
- [Govt extends deadlines for cos to file annual financial statements, returns](https://www.business-standard.com/amp/industry/news/govt-extends-deadlines-for-cos-to-file-annual-financial-statements-returns-126102500402_1.html)
- [mca extends aoc 4 mgt 7 filing deadlines fy 2025 26](https://taxguru.in/company-law/mca-extends-aoc-4-mgt-7-filing-deadlines-fy-2025-26.html)
- [Govt extends FY26 company filing deadlines, waives additional fees until December 31, 2026](https://www.ibtimes.co.in/govt-extends-fy26-company-filing-deadlines-waives-additional-fees-until-december-31-2026-907833)
- [india mca extends fy 2025 26 aoc4 mgt7 filing deadlines 47708](https://www.india-briefing.com/news/india-mca-extends-fy-2025-26-aoc4-mgt7-filing-deadlines-47708.html/)
- [mca extends fy26 annual filing deadlines companies get relief from additional fees until december 31](https://www.freepressjournal.in/business/mca-extends-fy26-annual-filing-deadlines-companies-get-relief-from-additional-fees-until-december-31)
- [taxguru.in](https://taxguru.in/?p=1094304)
- [Govt Extends Deadlines For FY26 Annual Filing, Waives Additional Fees For Companies](https://menafn.com/1111861291/Govt-Extends-Deadlines-For-FY26-Annual-Filing-Waives-Additional-Fees-For-Companies)
- [MCA extends annual filing deadlines, waives extra fees for FY26 filings](https://www.business-standard.com/finance/news/mca-extends-annual-filing-deadlines-waives-extra-fees-for-fy26-filings-126102401098_1.html)
- [MCA extends annual filing deadlines, waives extra fees for FY26 filings](https://www.business-standard.com/amp/finance/news/mca-extends-annual-filing-deadlines-waives-extra-fees-for-fy26-filings-126102401098_1.html)
- [MCA21 at 20: Filing extensions cannot become the new normal](https://www.businesstoday.in/amp/opinion/columns/story/mca21-at-20-filing-extensions-cannot-become-the-new-normal-564758-2026-10-30)
- [Corporate Laws & Corporate Governance Committee](https://icai.org/post/23612)
- [foxmandal.in](https://foxmandal.in/?p=62346)
- [AOC-4 and MGT-7 due date extension for FY 2025-26](https://ebizfiling.com/blog/aoc-4-and-mgt-7-due-date-extension/)

## User:

> 12/30/2026 11:36:26

> Great. Now write `src/utils/parseFilings.js`. It should accept any raw JSON input (not just this one file) and safely return:

1. `meta`: company name, incorporation date, current directors (handling joined/left), latest revenue/profit, and a plain-English 2-sentence summary.
2. `financials`: yearly revenue and profit all normalized to ₹ Lakhs, duplicates removed, revised filings applied, and explicit entries for missing years (like FY 2020-21) so charts don't silently bridge gaps.
3. `timeline`: chronological list of key company events.
4. `anomalies`: an array of every data issue found, with `severity` (high/medium/info), `title`, `rawDetail`, and `howHandled`.
5. Support an option `autoFixUnitTypo` (boolean) for suspected unit errors like FY 2023-24 (`8.91 lakhs` vs `crores`).
6. Handle empty input, invalid JSON, missing fields, or very long arrays gracefully without crashing.

Copy Claude's code into `src/utils/parseFilings.js`.

## Assistant:

> 12/30/2026 11:37:44

> Writing the timeline and summary logic.
>
> - Writing the timeline and summary logic.
> - **Done**

I'll write the parser as plain JavaScript, with your confirmation of the unit typo as an option that's off by default.

> Checking the loan-matching order and the variable renaming.
>
> - Write the filings parser
> - Checking the loan-matching order and the variable renaming.
> - Presenting file(s)...
> - Adding to memory
> - **Done**

I've written `parseFilings.js`; copy it into `src/utils/`. I haven't run it, so treat the expected results below as a check to make.

```js
import { parseFilings } from './utils/parseFilings';
import raw from '../data/filings.json';

const result = parseFilings(raw, { autoFixUnitTypo: false });
console.log(result.meta.summary);
console.table(result.financials);
console.table(result.anomalies);
```

Adjust the import path to wherever you put the JSON. For your file, you should see:

- **Directors:** Meera Joshi and Farah Khan.
- **FY 2020-21:** a row with `null` values and `status: 'missing'`. In Recharts, keep `connectNulls={false}` (the default) so a line chart shows the gap.
- **FY 2023-24:** `status: 'suspect'` with a `suggested` value. With `autoFixUnitTypo: true`, it becomes `'fixed'`, showing ₹891 lakh revenue and keeping the original in `asFiled`.
- **FY 2025-26:** noted as not yet due, not missing.

Choices to know about:

- **Missing-year rows** have the same shape for any input, but overdue dates are approximate (30 October for accounts, 29 November for annual returns). The extensions I included cover only FY 2024-25 and 2025-26, so update `EXTENDED` when MCA issues new ones.
- **Unit detection** is a heuristic based on revenue in nearby years. It needs at least two other years to compare with and can be wrong for a company whose revenue really did jump or collapse, which is why auto-fix is off by default.
- **Repeated issues** are merged into one anomaly with a `count`, so a badly broken file doesn't produce thousands of rows.
- **Long inputs** are cut off at 10,000 records, with a high-severity anomaly saying so.

> File: [/mnt/user-data/outputs/src/utils/parseFilings.js](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Futils%2FparseFilings.js)

## User:

> 12/30/2026 11:37:51

Now build the UI components using React, Tailwind CSS, `recharts`, and `lucide-react`. Design it like a production page on `filesure.in`—clean white/slate palette, crisp typography, generous spacing, zero clutter, and fully mobile-responsive.
Include these sections:

1. Header & 60-Second Summary: Company name, status/incorporation date, current directors, key metric cards (Latest Revenue, Latest Profit, Funding Raised, Data Warnings count), and the 2-sentence story.
2. Revenue & Profit Chart: Clean Recharts bar/composed chart in ₹ Lakhs, clearly marking missing years (FY 2020-21) and including a toggle switch to "Auto-correct suspected unit error (FY 2023-24)" so the user can see raw vs. corrected data.
3. Year-by-Year Story: A clean chronological timeline of what happened each year.
4. Data Quality & Issues Found: Clear cards explaining every anomaly found in the filings and how the app handled it.

Give me the complete code for `src/App.jsx` and any subcomponents you recommend.

## Assistant:

> 12/30/2026 11:38:38

> Planning the timeline grouping and data-issue cards.
>
> - Planning the timeline grouping and data-issue cards.
> - **Done**

I'll write the components and add a funding total to the parser, since the header card needs it.

> Checking how the output lines are counted.
>
> - Write UI components and add funding total
> - Checking how the output lines are counted.
> - Presenting file(s)...
> - **Done**

The page is built with the four sections: summary header, chart with the unit-correction toggle, year-by-year timeline and issue cards. I haven't run or previewed it.

To set it up:

1. Run `npm i recharts lucide-react` in a React project that already has Tailwind configured.
2. Copy the files into the same paths under `src/`, and put `filings.json` in `src/data/`.
3. Replace your earlier `parseFilings.js`, because I added `meta.fundingRaisedInr` for the funding card.

Choices I made that you might want to change:

- **Company status** reads as not stated, since the filings don't say whether the company is active. Showing "Active" would need another data source.
- **Funding raised** counts share allotments only (₹45 lakh here). The bank loan and initial capital are left out.
- **Unit correction** is off by default. The suspect year appears in amber, and a note under the chart gives the corrected value because the raw bar is too small to see.
- **Data warnings** counts high and medium issues. Informational notes still appear in the issue cards.

Check it at about 375px width. The chart is designed to scroll sideways there so the year labels stay readable.

> File: [/mnt/user-data/outputs/src/App.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2FApp.jsx)

> File: [/mnt/user-data/outputs/src/components/StoryHeader.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FStoryHeader.jsx)

> File: [/mnt/user-data/outputs/src/components/RevenueProfitChart.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FRevenueProfitChart.jsx)

> File: [/mnt/user-data/outputs/src/components/YearStory.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FYearStory.jsx)

> File: [/mnt/user-data/outputs/src/components/DataIssues.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FDataIssues.jsx)

> File: [/mnt/user-data/outputs/src/components/Section.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FSection.jsx)

> File: [/mnt/user-data/outputs/src/utils/format.js](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Futils%2Fformat.js)

> File: [/mnt/user-data/outputs/src/utils/parseFilings.js](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Futils%2FparseFilings.js)

## User:

> 12/30/2026 11:39:40

Add a clean, collapsible "Test Custom Data / Edge Cases" panel (accessible from a subtle button in the top bar) that lets a user:

* Paste custom JSON or upload a `.json` file
* Click one-click test buttons: Default Company, Empty Data, Broken JSON, and Very Long Data (100+ filings)
* Reset back to Tarangini Packaging Private Limited.

Make sure empty, broken, and very long inputs render clean, helpful states without breaking the layout.

## Assistant:

> 12/30/2026 11:40:13

> Checking how the input is loaded and the empty data states.
>
> - Checking how the input is loaded and the empty data states.
> - **Done**

I'll add the test panel and harden the layout for empty, broken and long inputs.

> Checking filing dates against the as-of date.
>
> - Add test panel and edge case handling
> - Checking filing dates against the as-of date.
> - Presenting file(s)...
> - **Done**

The test panel now opens from a **Test data** button in the top bar. Copy the five updated files into the same paths under `src/`. I haven't run this version either.

The panel has paste, `.json` upload (up to 5 MB), your four test buttons and a reset to Tarangini. Loading anything new turns unit auto-correct off.

Here's what to check:

| Test | What you should see |
|---|---|
| Empty Data | "No story to show yet", with a "No filings found" issue |
| Broken JSON | The same empty state, with an "Invalid JSON" issue and the error message |
| Very Long Data (135 filings) | A sideways-scrolling chart, FY 2010-11 marked missing, and the latest 10 years with a "Show all" button |
| Default Company | The original Tarangini page |

For long inputs, the header lists six directors and counts the rest, and each year in the timeline shows up to six filings. Also try the Very Long Data case on a phone-width screen, since its long company name and wide chart are the most likely to break the layout.

> File: [/mnt/user-data/outputs/src/components/TestPanel.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FTestPanel.jsx)

> File: [/mnt/user-data/outputs/src/App.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2FApp.jsx)

> File: [/mnt/user-data/outputs/src/utils/sampleCases.js](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Futils%2FsampleCases.js)

> File: [/mnt/user-data/outputs/src/components/YearStory.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FYearStory.jsx)

> File: [/mnt/user-data/outputs/src/components/StoryHeader.jsx](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FStoryHeader.jsx)

## User:

> 12/30/2026 11:50:29

Combine every file we created in this conversation into one complete, ready-to-run Vite + React + Tailwind CSS project and package it as a downloadable ZIP file named `filesure-company-story.zip`.
Make sure the ZIP includes all required files in the exact right folders:

* `package.json` (with `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `recharts`, and `lucide-react` included)
* `vite.config.js` (configured with React and `@tailwindcss/vite`)
* `index.html`
* `.gitignore` (ignoring `node_modules` and `dist`)
* `src/index.css` (with `@import "tailwindcss";`)
* `src/main.jsx`
* `src/data/filings.json` (the exact JSON file I uploaded earlier)
* `src/utils/parseFilings.js`
* `src/App.jsx` and every component file you created inside `src/components/`

aur 

```
src/
  data/filings.json          # untouched source
  domain/
    types.ts                 # raw and clean types
    parse.ts                 # dates, units to whole rupees
    dedupe.ts                # duplicates and revisions
    validate.ts              # anomalies and gaps, returned as issues
    timeline.ts              # yearly series, events, directors
    story.ts                 # plain-English sentences from clean data
    *.test.ts
  hooks/useCompanyStory.ts   # the only link between data and UI
  components/
    StoryHeader.tsx
    Headlines.tsx
    RevenueProfitChart.tsx
    EventTimeline.tsx
    DataIssues.tsx
    SourceTag.tsx            # filing ID behind each claim
  utils/format.ts            # ₹ lakh and crore display
  App.tsx
```


Before zipping:

1. Double-check every `import` path across all files so there are zero missing files or broken imports.
2. Do NOT include `node_modules` in the ZIP.
3. Give me the downloadable `filesure-company-story.zip` file.

## Assistant:

> 12/30/2026 11:57:45

> Choosing between the proposed TypeScript structure and the listed JS files.
>
> - Choosing between the proposed TypeScript structure and the listed JS files.
> - **Done**

I'll assemble the project, check every import, try a real build and then zip it.

> Checking the JSX syntax with TypeScript.
>
> - Assemble project, verify imports, parser and build
> - Checking the build output after the install.
> - See why install failed and what tools exist
> - Checking the JSX syntax with TypeScript.
> - **Done**

The package download timed out here, so I'll syntax-check every file and test-render the app with stand-ins for the chart and icon libraries.

> Tracing how the shared default source is reset between cases.
>
> - Syntax check and server-render all test cases
> - Tracing how the shared default source is reset between cases.
> - Create the ZIP and list its contents
> - Presenting file(s)...
> - **Done**

`filesure-company-story.zip` has every file you listed, plus `README.md`. Unzip it, then run this with Node.js 20 or newer:

```bash
cd filesure-company-story
npm install
npm run dev
```

What I checked:

- All 28 imports resolve, there's no `node_modules`, and `filings.json` is identical to your upload.
- The JavaScript and JSX have no syntax errors.
- The app server-rendered for all four test cases, with the empty state showing for empty and broken input. This used stand-ins for Recharts and Lucide.

**I couldn't run `npm install` or a Vite build**, because the package download timed out here. The chart, styling and mobile layout are still untested in a browser, so run `npm run build` and look at the page before you share it. If you see an error, paste it here.

On the second structure you pasted (`domain/`, `hooks/` and `.ts` files), **I didn't apply it**. That was my first proposal, and it conflicts with the JavaScript paths in your list, so the ZIP follows your list. It also has no unit tests.

If you want the TypeScript version, I'd do it as a separate step once this one runs, so you have a working copy to compare against.

> File: [/mnt/user-data/outputs/filesure-company-story.zip](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-company-story.zip)

## User:

> 12/30/2026 12:12:04

Create a clean, concise `README.md` file for this GitHub repository. Include:

* A 2-sentence overview of the FileSure Company Story app
* The 7 data issues found in `filings.json` and how the app handles each one
* Tech stack used (React, Vite, Tailwind CSS, Recharts)
* Simple steps to run locally (`npm install` and `npm run dev`)
* Placeholder links for the Live Demo and Walkthrough Video

## Assistant:

> 12/30/2026 12:12:19

> Checking how the issues get flagged and excluded.
>
> - Checking how the issues get flagged and excluded.
> - **Done**

I'll write the README and put the same copy in the ZIP.

> Checking the reply's format before sending it.
>
> - Write README and update the ZIP
> - Presenting file(s)...
> - Checking the reply's format before sending it.
> - Keep the two links on separate lines
> - **Done**

`README.md` is ready, and the ZIP now has the same copy.

Before you push it to GitHub, replace `ADD_LIVE_DEMO_URL` and `ADD_VIDEO_URL` with your links. Also run `npm install` and `npm run build` once, since the build is still untested.

The app reports more than seven items, so the table lists the seven I think affect the story most. The smaller notes get one line under it.

> File: [/mnt/user-data/outputs/README.md](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FREADME.md)

> File: [/mnt/user-data/outputs/filesure-company-story.zip](https://claude.ai/api/organizations/ad00ee45-11d2-4ad5-b4fd-2f7af0469a0e/conversations/6b61d251-4251-3a78-80bd-7cf7cea9d61b/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-company-story.zip)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
