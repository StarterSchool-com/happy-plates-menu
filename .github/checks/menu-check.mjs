// The Happy Plates menu checks. GitHub runs this on every pull request (see .github/workflows/menu-checks.yml).
// Usage: node .github/checks/menu-check.mjs prices|alt|photos
import { readFileSync, existsSync, statSync, appendFileSync, openSync, readSync, closeSync } from 'node:fs';

const which = process.argv[2];
const FILE = 'index.html';
const lines = readFileSync(FILE, 'utf8').split('\n');
const problems = [];
const passed = [];
const bad = (line, msg, fix) => problems.push({ line, msg, fix });
// A photo a browser can show: JPG, PNG, GIF or WebP, read from the file's first bytes (a renamed HEIC file fails).
const isPicture = f => { const b = Buffer.alloc(12); let n = 0; try { const fd = openSync(f, 'r'); n = readSync(fd, b, 0, 12, 0); closeSync(fd); } catch { return false; }
  return n >= 4 && ((b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || b.toString('latin1', 0, 4) === '\x89PNG' || b.toString('ascii', 0, 3) === 'GIF' || (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP')); };

// A leftover conflict marker breaks the whole page, so every check stops on it.
lines.forEach((text, i) => {
  if (/^\s*(<{7}|={7}|>{7})/.test(text)) {
    bad(i + 1, `A conflict marker (${text.trim().slice(0, 7)}) is still in index.html.`,
      'Delete the three marker lines: the one starting with <<<<<<<, the ======= line and the one starting with >>>>>>>.');
  }
});

// The page has exactly one "New this week" line. Two of them usually means a merge conflict kept both old versions.
// Matches <p class="new">, <p class='new'>, <p class=new>, extra spaces or attributes, any case; two on one line count as two.
const BANNER = /<p\b[^>]*\bclass\s*=\s*["']?new\b/gi;
const banners = [];
lines.forEach((text, i) => { for (const _ of text.replace(/<!--.*?-->/g, '').matchAll(BANNER)) banners.push(i + 1); });   // a commented-out old line doesn't show on the page
if (!problems.length && banners.length === 0) {
  const near = lines.findIndex(t => /new this week/i.test(t));
  bad(near >= 0 ? near + 1 : 1, 'The "New this week" line is missing.', 'Put back one line like <p class="new">New this week: Crunchy Fish Tacos</p> near the top of the page.');
}
if (!problems.length && banners.length > 1) bad(banners[1], `There are ${banners.length} "New this week" lines (${new Set(banners).size > 1 ? 'lines ' + [...new Set(banners)].join(' and ') : 'all on line ' + banners[0]}).`,
  'Keep one line that names every new dish, and delete the others.');

// Read every dish: <article class="dish"> ... </article>
const dishes = [];
let cur = null;
lines.forEach((text, i) => {
  if (text.includes('<article class="dish">')) {
    if (cur) bad(cur.start, `The dish block that starts on line ${cur.start} never closes: line ${i + 1} starts a new dish before its </article>.`,
      'Every dish needs all 6 lines: <article class="dish">, the photo, the name, the description, the price, and </article>.');
    cur = { start: i + 1, name: '(no name)', h3: [], img: [], priceLines: [] };
  }
  if (!cur) return;
  let m;
  if ((m = text.match(/<h3>(.*?)<\/h3>/))) { cur.name = m[1].trim(); cur.h3.push(i + 1); }
  if (text.includes('<img')) {
    cur.img.push(i + 1);
    cur.imgLine = i + 1;
    cur.src = (text.match(/src="([^"]*)"/) || [])[1];
    const a = text.match(/alt="([^"]*)"/);
    cur.alt = a ? a[1].trim() : null;
  }
  if ((m = text.match(/<p class="price">(.*?)<\/p>/))) { cur.priceLine = i + 1; cur.price = m[1].trim(); cur.priceLines.push(i + 1); }
  if (text.includes('</article>')) {
    // Two dishes glued into one block (usually a conflict fix that deleted only the marker lines) shows 2 names, photos or prices.
    const two = [['dish names', cur.h3], ['photos', cur.img], ['prices', cur.priceLines]].find(([, l]) => l.length > 1);
    if (two) bad(two[1][1], `The dish block that starts on line ${cur.start} has ${two[1].length} ${two[0]} (lines ${two[1].join(' and ')}). Two dishes got joined into one block.`,
      'Each dish needs its own complete block, from <article class="dish"> to </article>. Keep both dishes.');
    dishes.push(cur); cur = null;
  }
});
if (cur) bad(cur.start, `The dish block that starts on line ${cur.start} never closes.`, 'Add </article> as the last line of that dish.');

if (!problems.length) for (const d of dishes) {
  if (which === 'prices') {
    if (d.price === undefined) bad(d.start, `"${d.name}" has no price.`, 'Add a line like <p class="price">$12.50</p> inside the dish block.');
    else if (!/^\$\d{1,2}\.\d{2}$/.test(d.price)) bad(d.priceLine, `"${d.name}" has the price "${d.price}".`, 'Write it like $12.50: a dollar sign, the dollars, a dot, then two digits for the cents.');
    else if (+d.price.slice(1) < 5 || +d.price.slice(1) > 25) bad(d.priceLine, `"${d.name}" costs ${d.price}.`, 'Every dish needs a real price between $5.00 and $25.00.');
    else passed.push(`${d.name}: ${d.price}`);
  }
  if (which === 'alt') {
    const words = (d.alt || '').split(/\s+/).filter(Boolean);
    if (d.imgLine === undefined) bad(d.start, `"${d.name}" has no photo.`, 'Add an <img> line with a photo from the photos folder.');
    else if (d.alt === null || !words.length) bad(d.imgLine, `"${d.name}" has a photo with no alt text.`, 'Inside the <img> tag, add alt="..." with a few words that describe the photo.');
    else if (words.length < 3 || /^(photo|image|picture|food|dish)$/i.test(d.alt)) bad(d.imgLine, `"${d.name}" has the alt text "${d.alt}", which is too short.`, 'Describe what is in the photo in at least 3 words.');
    else passed.push(`${d.name}: "${d.alt}"`);
  }
  if (which === 'photos') {
    if (d.imgLine === undefined) bad(d.start, `"${d.name}" has no photo.`, 'Add an <img> line with a photo from the photos folder.');
    else if (!d.src || !d.src.startsWith('photos/') || !existsSync(d.src) || !statSync(d.src).isFile()) bad(d.imgLine, `"${d.name}" uses ${d.src || 'no file'}, which isn't in the photos folder.`, 'Pick a file name from the photos folder and spell it exactly, like photos/fish-tacos.jpg.');
    else if (!isPicture(d.src)) bad(d.imgLine, `"${d.name}" uses ${d.src}, which isn't a JPG or PNG picture.`, 'Take a screenshot of the photo, rename it like chicken-adobo.png, and upload the screenshot instead.');
    else passed.push(`${d.name}: ${d.src}`);
  }
}

const title = { prices: 'Prices look like $12.50', alt: 'Every photo has alt text', photos: 'Every photo file exists' }[which];
console.log(`${title}: checked ${dishes.length} dishes in ${FILE}`);
for (const p of passed) console.log(`  ✓ ${p}`);
for (const p of problems) console.log(`::error file=${FILE},line=${p.line},title=Line ${p.line}::Line ${p.line}: ${p.msg} Fix: ${p.fix}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, problems.length
    ? `### ✗ ${title}\n\n${problems.map(p => `- **Line ${p.line}:** ${p.msg} Fix: ${p.fix}`).join('\n')}\n`
    : `### ✓ ${title}\n\nAll ${dishes.length} dishes passed.\n`);
}
if (problems.length) { console.log(`${problems.length} problem${problems.length > 1 ? 's' : ''} found. Fix the line${problems.length > 1 ? 's' : ''} above, commit to your branch, and this check runs again.`); process.exit(1); }
console.log(`All ${dishes.length} dishes passed.`);
