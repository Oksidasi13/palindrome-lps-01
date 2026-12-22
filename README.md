# Longest Palindromic Substring

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/Oksidasi13/palindrome-lps-01/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/Oksidasi13/palindrome-lps-01/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

Entry for the make.fun bounty
[First to Pass: Longest Palindromic Substring](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95).

For each input line, the program writes the length of the longest
palindromic substring of that line — a run of consecutive characters that
reads the same forwards and backwards.

## How it works

`main.ts` (Node.js 22, standard library only) reads the single
`/input/<id>.in` file and writes one decimal integer per line to
`/output/<id>.out`, in order.

The core is Manacher's algorithm, linear in the length of each line. Two
radius arrays are computed separately — odd-length palindromes centred on
a character, and even-length palindromes centred between two characters —
instead of the interleaved-marker transform, because the usual marker
characters (`^`, `#`, `$`) can appear in the input itself. The input is
scanned as bytes (printable ASCII, one byte per character) and the radius
arrays are reused from line to line, so even a file of 20,000 lines with
5,000-character lines runs in a small fraction of the time limit.

Characters are compared exactly as written:

- letter case counts — `Abba` answers 2 (`bb`), not 4;
- spaces and punctuation count — ` aba ` answers 5, and
  `A man, a plan, a canal: Panama` answers 3;
- nothing is trimmed, folded or dropped;
- an empty line answers 0, and the empty piece after the final newline
  is not a line.

## Examples

| Input             | Answer |
| ----------------- | ------ |
| `babad`           | 3      |
| `cbbd`            | 2      |
| `forgeeksskeegfor` | 10    |
| `a`               | 1      |
| _(empty line)_    | 0      |

## Running it

```sh
node main.ts
```

That reads `/input/<id>.in` and writes `/output/<id>.out`. For a local
check, point the directories elsewhere:

```sh
mkdir -p /tmp/in /tmp/out
printf 'babad\ncbbd\nforgeeksskeegfor\na\n\n' > /tmp/in/ex.in
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/ex.out   # 3 2 10 1 0, one per line
```
