const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
require('../js/bs-data');
require('../js/nepali-calendar');
const c = NepaliCalendar;
assert.deepEqual(c.toBS('1943-04-14'), {year: 2000, month: 1, day: 1, tier: 'attested'});
assert.equal(c.toAD('२०८३', '८', '२५'), '2026-12-11');
assert.throws(() => c.toAD(2083, 13, 1));
assert.throws(() => c.toAD(2083, 1, 33));
assert.throws(() => c.toBS('2026-02-30'));
assert.throws(() => c.toBS('1943-04-13'));
let count = 0;
for (const [year, entry] of Object.entries(BS_CALENDAR_DATA)) {
    for (let m = 1; m <= 12; m++) {
        for (let d = 1; d <= entry.days[m - 1]; d++) {
            const result = c.toBS(c.toAD(year, m, d));
            assert.equal(result.year, +year); assert.equal(result.month, m); assert.equal(result.day, d);
            count++;
        }
    }
}
assert.equal(c.fiscalRange(c.toAD(2083, 3, 31)).year, 2082);
assert.equal(c.fiscalRange(c.toAD(2083, 4, 1)).year, 2083);
assert.match(c.format(c.toAD(2199, 1, 1)), /extrapolation/);
vm.runInThisContext(fs.readFileSync('js/analytics.js', 'utf8') + '\nglobalThis.TestAnalytics = Analytics;');
(async () => {
    const analytics = new TestAnalytics({getAll: async () => [
        {date: '2026-01-01', type: 'expense', amount: 10, category: 'Food', account: 'cash'},
        {date: '2026-02-01', type: 'expense', amount: 20, category: 'Food', account: 'cash'}
    ]});
    const report = await analytics.generateReport('custom', '2026-02-01', '2026-02-02');
    assert.equal(report.summary.totalExpense, 20);
    assert.equal(report.summary.transactionCount, 1);
    await assert.rejects(analytics.generateReport('custom', '2026-03-01', '2026-02-01'));
    assert.equal(analytics.getDateRange('bsMonth').startDate, c.toAD(c.toBS(c.today()).year, c.toBS(c.today()).month, 1));
    console.log(`PASS: ${count} BS dates round-trip; invalid dates, tier warnings, FY boundaries, custom analytics.`);
})();
