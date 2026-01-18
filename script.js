const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>/?~",
};

const pwEl = document.getElementById("pw");
const copyBtn = document.getElementById("copy");
const lenInput = document.getElementById("len");
const lenVal = document.getElementById("lenVal");
const genBtn = document.getElementById("gen");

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
}

lenVal.textContent = lenInput.value;
