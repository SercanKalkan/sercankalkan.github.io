// Anniversary moment, fixed to Turkey time (UTC+3) so every visitor sees the same count.
const START = new Date("2019-12-02T19:09:00+03:00");
// Second "since" counter (count-up only, no celebration).
const START2 = new Date("2025-12-06T00:00:00+03:00");

const UNITS = ["Years", "Months", "Days", "Hours", "Minutes", "Seconds"];
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Add n calendar months, clamping the day (e.g. Jan 31 + 1 month = Feb 28/29).
function addMonths(date, n) {
    const d = new Date(date);
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, lastDay));
    return d;
}

// Calendar-accurate difference: real years and months, not 365/30-day blocks.
function calendarDiff(from, to) {
    let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    if (addMonths(from, months) > to) months--;
    let rest = to - addMonths(from, months);

    const days = Math.floor(rest / DAY);
    rest -= days * DAY;
    const hours = Math.floor(rest / HOUR);
    rest -= hours * HOUR;
    const minutes = Math.floor(rest / MINUTE);
    rest -= minutes * MINUTE;
    const seconds = Math.floor(rest / SECOND);

    return [Math.floor(months / 12), months % 12, days, hours, minutes, seconds];
}

// First anniversary strictly after `now`.
function nextAnniversary(now) {
    let years = now.getFullYear() - START.getFullYear();
    let next = addMonths(START, years * 12);
    while (next <= now) next = addMonths(START, ++years * 12);
    return next;
}

// Build the boxes once; afterwards only the numbers change.
function buildTimer(container) {
    return UNITS.map((unit) => {
        const box = document.createElement("div");
        const value = document.createTextNode("0");
        const label = document.createElement("span");
        label.textContent = " " + unit;
        box.append(value, label);
        container.append(box);
        return value;
    });
}

function render(nodes, values) {
    values.forEach((v, i) => {
        const text = String(v);
        if (nodes[i].nodeValue !== text) nodes[i].nodeValue = text;
    });
}

const WELCOME_MS = 1000;      // "WELCOME MY LOVE" stays on screen this long
const CELEBRATION_MS = 8000;  // fireworks + year, then the new countdown starts

// Open the page with ?demo to see the celebration 5 seconds after the welcome.
const demo = new URLSearchParams(location.search).has("demo");

const welcome = document.getElementById("welcome");
const timer = document.getElementById("timer");
const timer2 = document.getElementById("timer2");
const celebration = document.getElementById("celebration");
document.getElementById("year").textContent = new Date().getFullYear();

let sinceNodes, since2Nodes, untilNodes, target;
let celebrateUntil = 0;
let tickTimer;

function celebrate(now) {
    celebrateUntil = now.getTime() + CELEBRATION_MS;
    // Years together so far, written inside a glowing heart.
    const years = calendarDiff(START, now)[0];
    celebration.innerHTML = `
        <svg class="heart" viewBox="-8 -8 116 108" role="img" aria-label="${years} YIL">
            <path d="M50 90 C20 68 4 50 4 30 C4 15 15 4 28 4 C38 4 46 10 50 20 C54 10 62 4 72 4 C85 4 96 15 96 30 C96 50 80 68 50 90 Z"/>
            <text x="50" y="46" text-anchor="middle" dominant-baseline="middle">${years} YIL</text>
        </svg>`;
    celebration.hidden = false;
    if (window.launchFireworks) window.launchFireworks(CELEBRATION_MS);
    setTimeout(() => {
        celebration.hidden = true;
    }, CELEBRATION_MS);
}

function tick() {
    const now = new Date();
    render(sinceNodes, calendarDiff(START, now));
    render(since2Nodes, calendarDiff(START2, now));

    if (now >= target) {
        celebrate(now);
        target = nextAnniversary(now);
    }
    // Hold at zero while celebrating, then count down to the next anniversary.
    render(untilNodes, now.getTime() < celebrateUntil ? [0, 0, 0, 0, 0, 0] : calendarDiff(now, target));

    // Run again right at the next full second so the clock never skips or drifts.
    clearTimeout(tickTimer);
    tickTimer = setTimeout(tick, SECOND - (Date.now() % SECOND));
}

// Background tabs slow timers down; catch up the moment the page is visible again.
document.addEventListener("visibilitychange", () => {
    if (!document.hidden && target) tick();
});

setTimeout(() => {
    welcome.hidden = true;
    timer.hidden = false;
    timer2.hidden = false;
    sinceNodes = buildTimer(timer);
    since2Nodes = buildTimer(timer2);
    untilNodes = buildTimer(document.getElementById("countdown"));
    const now = new Date();
    target = demo ? new Date(now.getTime() + 5 * SECOND) : nextAnniversary(now);
    // Opened within a minute after the anniversary moment: still celebrate.
    if (!demo && now - addMonths(target, -12) < MINUTE) target = now;
    tick();
}, WELCOME_MS);
