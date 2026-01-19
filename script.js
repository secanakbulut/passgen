const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>/?~",
};

const HASHES_PER_SEC = 1e11; // ballpark for a modern GPU farm vs slow hash
const UNIVERSE_AGE_SEC = 1e17;

const pwEl = document.getElementById("pw");
const copyBtn = document.getElementById("copy");
const lenInput = document.getElementById("len");
const lenVal = document.getElementById("lenVal");
const genBtn = document.getElementById("gen");
const entropyEl = document.getElementById("entropy");
const crackEl = document.getElementById("crack");
const verdictEl = document.getElementById("verdict");

const toggles = {
  lower: document.getElementById("lower"),
  upper: document.getElementById("upper"),
  digits: document.getElementById("digits"),
  symbols: document.getElementById("symbols"),
};

lenInput.addEventListener("input", () => {
  lenVal.textContent = lenInput.value;
});

genBtn.addEventListener("click", generate);
copyBtn.addEventListener("click", () => {
  pwEl.select();
  document.execCommand("copy");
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
  if (!pool) {
    pwEl.value = "pick at least one charset";
    updateStrength(0, 0);
    return;
  }
  const length = parseInt(lenInput.value, 10);
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += pool[buf[i] % pool.length];
  }
  pwEl.value = out;

  const H = length * Math.log2(pool.length);
  updateStrength(H, length);
}

function updateStrength(H, length) {
  if (length === 0) {
    entropyEl.textContent = "0 bits";
    crackEl.textContent = "n/a";
    verdictEl.textContent = "no charset selected";
    return;
  }
  entropyEl.textContent = `${H.toFixed(1)} bits`;
  crackEl.textContent = humanCrackTime(H);

  if (H < 40)       verdictEl.textContent = "weak. a laptop could brute force this.";
  else if (H < 60)  verdictEl.textContent = "okay for low-stakes accounts.";
  else if (H < 80)  verdictEl.textContent = "good. resists most offline attacks.";
  else if (H < 100) verdictEl.textContent = "strong.";
  else              verdictEl.textContent = "very strong. probably overkill, but nice.";
}

function humanCrackTime(H) {
  // attacker on average searches half the keyspace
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

lenVal.textContent = lenInput.value;
