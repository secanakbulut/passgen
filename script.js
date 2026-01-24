// charsets
const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>/?~",
};

const HASHES_PER_SEC = 1e11; // ~modern GPU farm
const UNIVERSE_AGE_SEC = 1e17;

const pwEl = document.getElementById("pw");
const copyBtn = document.getElementById("copy");
const copiedEl = document.getElementById("copied");
const lenInput = document.getElementById("len");
const lenVal = document.getElementById("lenVal");
const genBtn = document.getElementById("gen");
const entropyEl = document.getElementById("entropy");
const crackEl = document.getElementById("crack");
const barEl = document.getElementById("bar");
const verdictEl = document.getElementById("verdict");
const histList = document.getElementById("histList");
const clearHistBtn = document.getElementById("clearHist");

const toggles = {
  lower: document.getElementById("lower"),
  upper: document.getElementById("upper"),
  digits: document.getElementById("digits"),
  symbols: document.getElementById("symbols"),
};

let history = [];

lenInput.addEventListener("input", () => {
  lenVal.textContent = lenInput.value;
});

genBtn.addEventListener("click", generate);
copyBtn.addEventListener("click", copyPassword);
clearHistBtn.addEventListener("click", () => {
  history = [];
  renderHist();
});

// regenerate when toggles change, only if we already have a password
Object.values(toggles).forEach((cb) => {
  cb.addEventListener("change", () => {
    if (pwEl.value && pwEl.value !== "click generate") generate();
  });
});

function activeCharset() {
  let pool = "";
  if (toggles.lower.checked) pool += SETS.lower;
  if (toggles.upper.checked) pool += SETS.upper;
  if (toggles.digits.checked) pool += SETS.digits;
  if (toggles.symbols.checked) pool += SETS.symbols;
  return pool;
}

function generate() {
  const pool = activeCharset();
  if (pool.length === 0) {
    pwEl.value = "pick at least one charset";
    updateStrength(0, 0);
    return;
  }

  const length = parseInt(lenInput.value, 10);
  const out = new Array(length);
  // crypto.getRandomValues: rejection sampling to avoid modulo bias
  const buf = new Uint32Array(length);
  // we may need to reroll some indices
  let i = 0;
  const limit = Math.floor(0xFFFFFFFF / pool.length) * pool.length;
  while (i < length) {
    crypto.getRandomValues(buf);
    for (let j = 0; j < buf.length && i < length; j++) {
      if (buf[j] < limit) {
        out[i++] = pool[buf[j] % pool.length];
      }
    }
  }

  const password = out.join("");
  pwEl.value = password;

  const H = length * Math.log2(pool.length);
  updateStrength(H, length);
  pushHistory(password);
}

function updateStrength(H, length) {
  if (length === 0) {
    entropyEl.textContent = "0 bits";
    crackEl.textContent = "n/a";
    barEl.style.width = "0%";
    barEl.style.background = "var(--danger)";
    verdictEl.textContent = "no charset selected";
    return;
  }

  entropyEl.textContent = `${H.toFixed(1)} bits`;
  crackEl.textContent = humanCrackTime(H);

  // bar: 0 at 28 bits, full at 128
  const pct = Math.max(0, Math.min(100, ((H - 28) / (128 - 28)) * 100));
  barEl.style.width = pct + "%";

  let color, verdict;
  if (H < 40)      { color = "var(--danger)"; verdict = "weak. a laptop could brute force this."; }
  else if (H < 60) { color = "var(--warn)";   verdict = "okay for low-stakes accounts."; }
  else if (H < 80) { color = "#e8c468";       verdict = "good. resists most offline attacks."; }
  else if (H < 100){ color = "var(--accent)"; verdict = "strong."; }
  else             { color = "var(--accent)"; verdict = "very strong. probably overkill, but nice."; }

  barEl.style.background = color;
  verdictEl.textContent = verdict;
}

function humanCrackTime(H) {
  // average attacker searches half the space
  const seconds = Math.pow(2, H - 1) / HASHES_PER_SEC;

  if (seconds < 1) return "less than a second";
  if (seconds > UNIVERSE_AGE_SEC) return "longer than the age of the universe";

  const units = [
    [60, "second", "seconds"],
    [60, "minute", "minutes"],
    [24, "hour", "hours"],
    [365.25, "day", "days"],
    [1000, "year", "years"],
    [1000, "thousand years", "thousand years"],
    [1000, "million years", "million years"],
    [Infinity, "billion years", "billion years"],
  ];

  let value = seconds;
  for (let i = 0; i < units.length; i++) {
    const [div, sing, plur] = units[i];
    if (value < div) {
      const rounded = Math.round(value);
      return `${rounded} ${rounded === 1 ? sing : plur}`;
    }
    value = value / div;
  }
  return "longer than the age of the universe";
}

function copyPassword() {
  const text = pwEl.value;
  if (!text || text === "click generate" || text === "pick at least one charset") return;

  // try modern API, fall back if it fails
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showCopied, fallbackCopy);
  } else {
    fallbackCopy();
  }

  function fallbackCopy() {
    pwEl.select();
    try { document.execCommand("copy"); showCopied(); } catch (e) { /* shrug */ }
    pwEl.setSelectionRange(0, 0);
  }
}

function showCopied() {
  copiedEl.textContent = "copied";
  setTimeout(() => { copiedEl.textContent = ""; }, 1400);
}

function pushHistory(pw) {
  history.unshift(pw);
  if (history.length > 5) history.pop();
  renderHist();
}

function renderHist() {
  histList.innerHTML = "";
  if (history.length === 0) {
    const li = document.createElement("li");
    li.className = "hist-empty";
    li.textContent = "history is empty";
    histList.appendChild(li);
    return;
  }
  history.forEach((pw) => {
    const li = document.createElement("li");
    li.textContent = pw;
    li.title = "click to copy";
    li.addEventListener("click", () => {
      pwEl.value = pw;
      copyPassword();
    });
    histList.appendChild(li);
  });
}

// kick off
lenVal.textContent = lenInput.value;
