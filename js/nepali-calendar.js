/* Date-only arithmetic uses UTC days, never the browser's timezone. */
(function (root) {
    'use strict';
    const DAY = 86400000;
    const data = root.BS_CALENDAR_DATA;
    const months = ['Baishakh / बैशाख', 'Jestha / जेठ', 'Ashadh / असार', 'Shrawan / साउन', 'Bhadra / भदौ', 'Ashwin / असोज', 'Kartik / कार्तिक', 'Mangsir / मंसिर', 'Poush / पुष', 'Magh / माघ', 'Falgun / फाल्गुन', 'Chaitra / चैत'];
    const ascii = value => String(value).replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));
    const iso = d => d.toISOString().slice(0, 10);
    function day(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Use YYYY-MM-DD');
        const n = Date.parse(value + 'T00:00:00Z');
        if (!Number.isFinite(n) || iso(new Date(n)) !== value) throw new RangeError('Invalid AD date');
        return n / DAY;
    }
    function toBS(value) {
        const n = day(value);
        for (const [year, entry] of Object.entries(data).reverse()) {
            let offset = n - day(entry.start);
            if (offset < 0) continue;
            for (let m = 0; m < 12; m++) {
                if (offset < entry.days[m]) return {year: +year, month: m + 1, day: offset + 1, tier: entry.tier};
                offset -= entry.days[m];
            }
        }
        throw new RangeError('Outside supported BS years 2000–2199');
    }
    function toAD(year, month, date) {
        year = +ascii(year); month = +ascii(month); date = +ascii(date);
        const entry = data[year];
        if (!entry || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(date) || date < 1 || date > entry.days[month - 1]) throw new RangeError('Invalid BS date');
        return iso(new Date((day(entry.start) + entry.days.slice(0, month - 1).reduce((a, b) => a + b, 0) + date - 1) * DAY));
    }
    function today() {
        const parts = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Kathmandu', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(new Date());
        const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
        return `${p.year}-${p.month}-${p.day}`;
    }
    function localISO(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
    let mode = 'BS';
    try { mode = localStorage.getItem('calendarMode') === 'AD' ? 'AD' : 'BS'; } catch (_) { /* private mode */ }
    const calendar = root.NepaliCalendar = {
        toBS, toAD, today, localISO, ascii, months,
        format(value) {
            if (!value) return '';
            try {
                const bs = toBS(value);
                const text = `${bs.year} ${months[bs.month - 1].split(' / ')[0]} ${bs.day} BS`;
                const warning = bs.tier === 'attested' ? '' : ` [${bs.tier}]`;
                return mode === 'BS' ? `${text}${warning} (${value} AD)` : `${value} AD (${text}${warning})`;
            } catch (_) { return `${value} AD (outside BS table)`; }
        },
        fiscalRange(value = today()) {
            const bs = toBS(value);
            const year = bs.month >= 4 ? bs.year : bs.year - 1;
            const start = toAD(year, 4, 1);
            return {startDate: start, endDate: iso(new Date((day(toAD(year + 1, 4, 1)) - 1) * DAY)), year};
        }
    };
    if (typeof document === 'undefined') return;
    const widgets = new Map();
    function attach(input) {
        if (widgets.has(input)) return;
        input.setAttribute('aria-label', `${input.id}: AD date (YYYY-MM-DD)`);
        const box = document.createElement('div'); box.className = 'bs-date-control';
        const picker = document.createElement('div'); picker.className = 'bs-picker';
        const year = document.createElement('select'); year.setAttribute('aria-label', 'BS year');
        Object.keys(data).forEach(y => year.add(new Option(y, y)));
        const month = document.createElement('select'); month.setAttribute('aria-label', 'BS month');
        months.forEach((m, i) => month.add(new Option(m, i + 1)));
        const date = document.createElement('input'); date.type = 'text'; date.inputMode = 'numeric'; date.placeholder = 'Day / दिन'; date.setAttribute('aria-label', 'BS day (English or Nepali digits)');
        const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'calendar-toggle';
        const hint = document.createElement('small'); hint.className = 'date-equivalent'; hint.setAttribute('aria-live', 'polite');
        input.after(box); picker.append(year, month, date); box.append(toggle, picker, hint);
        let ownMode = null;
        function sync() {
            const hidden = input.style.display === 'none';
            box.hidden = hidden;
            const bsMode = (ownMode || mode) === 'BS';
            // Keep the native input available for validation, storage and existing handlers.
            input.classList.toggle('ad-date-secondary', bsMode);
            picker.hidden = !bsMode;
            toggle.textContent = bsMode ? 'BS ▾ Switch to AD' : 'AD ▾ Switch to BS';
            toggle.setAttribute('aria-label', `${input.id}: switch date calendar`);
            try {
                const bs = toBS(input.value || today());
                year.value = bs.year; month.value = bs.month; date.value = input.value ? bs.day : '';
                hint.textContent = input.value ? calendar.format(input.value) : (input.required ? 'Required: choose a BS or AD date' : 'Optional: choose a date or leave empty');
            } catch (_) { hint.textContent = 'AD date is outside BS years 2000–2199. Use AD mode.'; }
            date.setCustomValidity('');
        }
        function commit() {
            try {
                if (!date.value.trim()) input.value = '';
                else input.value = toAD(year.value, month.value, date.value);
                date.setCustomValidity('');
                input.dispatchEvent(new Event('input', {bubbles: true}));
                input.dispatchEvent(new Event('change', {bubbles: true}));
            } catch (error) { date.setCustomValidity(error.message); date.reportValidity(); }
        }
        [year, month, date].forEach(el => el.addEventListener('change', commit));
        input.addEventListener('change', sync);
        toggle.addEventListener('click', () => { ownMode = (ownMode || mode) === 'BS' ? 'AD' : 'BS'; sync(); });
        // Application opens edit forms by assigning .value directly.
        const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        Object.defineProperty(input, 'value', {get() {return descriptor.get.call(this);}, set(v) {descriptor.set.call(this, v); sync();}});
        widgets.set(input, {sync, reset() {ownMode = null; sync();}});
        sync();
    }
    document.addEventListener('DOMContentLoaded', () => {
        const selector = document.getElementById('calendarMode'); selector.value = mode;
        selector.addEventListener('change', () => {
            mode = selector.value;
            try { localStorage.setItem('calendarMode', mode); } catch (_) {}
            widgets.forEach(w => w.reset());
            document.querySelectorAll('[data-ad-date]').forEach(el => {el.textContent = calendar.format(el.dataset.adDate);});
        });
        function scan() { document.querySelectorAll('input[type="date"]').forEach(attach); }
        scan();
        new MutationObserver(records => {
            if (records.some(r => r.type === 'childList')) scan();
            records.filter(r => r.type === 'attributes').forEach(r => widgets.get(r.target)?.sync());
        }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['style']});
        document.addEventListener('reset', () => setTimeout(() => widgets.forEach(w => w.sync()), 0));
        const todayLabel = document.getElementById('nepalToday');
        function updateToday() {
            const fy = calendar.fiscalRange();
            todayLabel.textContent = `नेपाल • ${calendar.format(today())} • FY ${fy.year}/${String(fy.year + 1).slice(-2)} (Shrawan–Ashadh)`;
        }
        selector.addEventListener('change', updateToday); updateToday();
    });
})(globalThis);
