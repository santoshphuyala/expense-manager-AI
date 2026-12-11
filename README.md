# Expense Tracker Pro — Nepal calendar support

A static, client-side expense tracker. Serve the repository over HTTP (for example,
`python3 -m http.server 8000 --bind 0.0.0.0`) rather than opening the HTML as a file.

## Nepal features

- All date inputs have BS year/month/day selection and an AD native date picker.
  Enter BS days using English or Nepali digits. Clear the day to clear the date.
- The header calendar preference is saved locally. Individual fields can override it.
  Displayed record dates show both calendars; switching does not change stored dates.
- Dates continue to be stored/exported as ISO AD for existing data and backup compatibility.
- Today's date uses Asia/Kathmandu. NPR amounts use lakh/crore digit grouping.
- Analytics includes this BS month and Nepal's Shrawan–Ashadh fiscal year.
  Existing standard month/year options are Gregorian; charts retain Gregorian period groupings.
- Local categories include remittance, rent, Dashain/Tihar, internet/mobile and EMI.
  These are added to existing installations without replacing categories or records.
- Navigation is three rows of three buttons, including small screens.

## Calendar data

`data/bs_calendar_2000_2199.csv` is the supplied source. `js/bs-data.js` is its bundled
representation, avoiding a runtime fetch and allowing offline conversion. Coverage
is BS 2000–2199. Data is used as supplied, not independently certified. Non-attested
rows retain their source tier (including extrapolation) in date displays; do not rely
on projected dates for official deadlines. Out-of-range dates remain accessible in AD.

## Fixes included

- Custom analytics now respects selected start/end dates and rejects reversed ranges.
- Comparison periods use the selected period length, including custom ranges.
- Nepal date defaults no longer take yesterday's UTC date near local midnight.
- Monthly trend keys no longer shift into the previous month through UTC conversion.
- CSV values correctly escape quotes, commas and line breaks.
- Service worker is registered rather than executed as a page script. Calendar assets
  are cached and a failed optional CDN request no longer prevents all local caching.
- Missing Chart.js no longer crashes dashboard rendering.

External chart, Bootstrap, spreadsheet and OCR libraries still require CDN access on
first use. This change does not bundle those libraries or provide automatic exchange rates.

## Tests

- `node tests/calendar.test.js`: all 73,051 BS dates round-trip, boundary validation,
  source warnings, fiscal-year boundaries, custom analytics.
- `npm install --no-save jsdom` then `node tests/calendar-ui.test.js`: DOM integration
  for date value assignment, Nepali digits, toggles, local preference and hidden filters.

DOM tests are not a substitute for visual testing on a real mobile browser.
