// Longest palindromic substring length, one answer per input line.
//
// Reads the single /input/<id>.in file and writes /output/<id>.out with
// one decimal integer per input line, in order.
//
// Input lines are printable ASCII (codes 32-126), each ending in LF, so a
// character is one byte and the whole file is handled as bytes: no
// decoding, no trimming, no case folding. Spaces and punctuation are
// characters like any other, "A" and "a" differ, and an empty line
// answers 0. The empty piece after the final LF is not a line.
//
// Algorithm: Manacher's algorithm, O(n) time and O(n) extra space per
// line, which handles the longest lines (5,000 characters) and the
// largest files (20,000 lines / 1,000,000 bytes) far inside the time
// limit. Two radius arrays are kept separate instead of using the
// interleaved-marker transform, because the usual marker characters
// (^, #, $) can themselves appear in a line:
//   d1[i] = number of odd-length palindromes centred at i
//           (the longest spans s[i - d1[i] + 1 .. i + d1[i] - 1])
//   d2[i] = number of even-length palindromes centred between i-1 and i
//           (the longest spans s[i - d2[i] .. i + d2[i] - 1])
// In each pass [l, r] is the rightmost palindrome found so far; a centre
// inside it starts from its mirror image's radius, capped at the border,
// so each position is only ever expanded past once overall.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Radius scratch space, grown to the longest line seen and reused for
// every line, so a file of many short lines allocates almost nothing.
let d1 = new Int32Array(0);
let d2 = new Int32Array(0);

function longestPalindrome(s: Uint8Array, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  if (d1.length < n) {
    d1 = new Int32Array(n);
    d2 = new Int32Array(n);
  }
  let best = 1;

  // Odd lengths.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      s[start + i - k] === s[start + i + k]
    ) {
      k++;
    }
    d1[i] = k--;
    if (i + k > r) {
      l = i - k;
      r = i + k;
    }
    const length = 2 * d1[i] - 1;
    if (length > best) {
      best = length;
      // No odd palindrome can beat this; even lengths may still win.
      if (best >= n - 1) break;
    }
  }
  if (best === n) return best;

  // Even lengths.
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      s[start + i - k - 1] === s[start + i + k]
    ) {
      k++;
    }
    d2[i] = k--;
    if (i + k > r) {
      l = i - k - 1;
      r = i + k;
    }
    const length = 2 * d2[i];
    if (length > best) {
      best = length;
      if (best >= n - 1) return best;
    }
  }
  return best;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader mounts exactly one .in file; sorting keeps the choice
// deterministic even if a stray file ever sits beside it.
const inputName = readdirSync(inputDir)
  .filter((name) => name.endsWith('.in'))
  .sort()[0];
if (!inputName) throw new Error(`no .in file in ${inputDir}`);
const id = inputName.slice(0, -'.in'.length);

const data = readFileSync(join(inputDir, inputName));

// Split on LF by scanning bytes. A line is the run of bytes before an LF;
// bytes after the final LF (none, in well-formed input) would be one last
// unterminated line, and an empty file has no lines at all.
const answers: number[] = [];
let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    answers.push(longestPalindrome(data, lineStart, i));
    lineStart = i + 1;
  }
}
if (lineStart < data.length) {
  answers.push(longestPalindrome(data, lineStart, data.length));
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, `${id}.out`),
  answers.length === 0 ? '' : answers.join('\n') + '\n',
);
