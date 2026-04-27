# passgen

<p align="center">
  <img src="docs/screenshot.png" width="48%"/>
  <img src="docs/screenshot-2.png" width="48%"/>
</p>

A password generator with a strength meter that does not lie. Most generators give you a green bar and call it a day. This one tells you the actual entropy in bits and roughly how long it would take to brute force, based on numbers you can argue with.

## The math

If your charset has `N` characters and your password is `L` long, the Shannon entropy of a random pick is:

```
H = log2(N^L) = L * log2(N)
```

So 16 lowercase letters gives you `16 * log2(26) ≈ 75.2 bits`. That is the only number that really matters.

For the crack time, I assumed an attacker can run `10^11` guesses per second. That is roughly what a small GPU farm can do against a slow hash like bcrypt. Average case they search half the space:

```
t ≈ 2^(H-1) / 10^11   seconds
```

Then I just bin the seconds into something readable, and once you cross `10^17` seconds the result is older than the universe so the app just says that.

The numbers will be optimistic for fast hashes (MD5, SHA-1) and pessimistic for slow ones (Argon2 with high memory cost). Pick a threat model and adjust the constant in `script.js` if you care.

## What you can change

- length, 8 to 64
- four charset toggles, lowercase, uppercase, digits, symbols
- last 5 generated passwords, click one to copy
- a copy button, because of course

Generation uses `crypto.getRandomValues` with rejection sampling, so there is no modulo bias.

## Running it

There is no build step, no package.json. Just open the file.

```
git clone https://github.com/secanakbulut/passgen.git
cd passgen
open index.html
```

## Files

- `index.html` markup
- `style.css` styling
- `script.js` generator, entropy and crack time

## License

PolyForm Noncommercial 1.0.0. Free to use for personal stuff and learning, not for selling.
