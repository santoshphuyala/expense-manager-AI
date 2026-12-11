// Optional DOM integration test: npm install --no-save jsdom
const assert = require('node:assert/strict');
const fs = require('node:fs');
let JSDOM;
try { ({JSDOM} = require('jsdom')); }
catch (_) { ({JSDOM} = require('../.cache/browser/node_modules/jsdom')); }
const dom = new JSDOM(`<select id="calendarMode"><option>BS</option><option>AD</option></select><div id="nepalToday"></div><form><input type="date" id="txnDate" required><input type="date" id="analyticsStartDate" style="display:none"></form>`, {url: 'https://example.test', runScripts: 'outside-only'});
const w = dom.window;
w.eval(fs.readFileSync('js/bs-data.js', 'utf8'));
w.eval(fs.readFileSync('js/nepali-calendar.js', 'utf8'));
w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
const input = w.document.getElementById('txnDate');
assert.equal(w.document.querySelectorAll('.bs-date-control').length, 2);
input.value = '2026-12-11';
const box = input.nextElementSibling;
assert.equal(box.querySelector('select').value, '2083');
const day = box.querySelector('input');
assert.equal(day.value, '25');
day.value = '२६'; day.dispatchEvent(new w.Event('change'));
assert.equal(input.value, '2026-12-12');
const selector = w.document.getElementById('calendarMode');
selector.value = 'AD'; selector.dispatchEvent(new w.Event('change'));
assert.equal(box.querySelector('.bs-picker').hidden, true);
assert.equal(input.value, '2026-12-12');
assert.equal(w.localStorage.getItem('calendarMode'), 'AD');
box.querySelector('button').click();
assert.equal(box.querySelector('.bs-picker').hidden, false);
day.value = ''; day.dispatchEvent(new w.Event('change'));
assert.equal(input.value, '');
assert.equal(w.document.getElementById('analyticsStartDate').nextElementSibling.hidden, true);
w.close();
console.log('PASS: date widgets, edit-value sync, Nepali digits, local/global toggles, persistence, clear, hidden filters.');
