const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.resolve(__dirname, '..', 'database.js');
const SOURCE_URL = 'https://sensorika.academy/topstudent/';

function makeAbsolute(src) {
  if (!src) return src;
  if (src.startsWith('//')) return 'https:' + src;
  if (/^https?:\/\//i.test(src)) return src;
  return new URL(src, SOURCE_URL).toString();
}

async function fetchTopStudentImages() {
  const res = await axios.get(SOURCE_URL, { timeout: 15000 });
  const $ = cheerio.load(res.data);
  const imgs = [];
  // heuristic: collect images that look like student photos
  $('img').each((i, el) => {
    const src = $(el).attr('src') || $(el).attr('data-src') || '';
    if (!src) return;
    const abs = makeAbsolute(src);
    if (abs.includes('/uploads/') || /photo_/i.test(abs) || abs.includes('thumbs')) imgs.push(abs);
  });
  const uniq = [...new Set(imgs)];
  return uniq.slice(0, 11);
}

function replaceRasmBlock(fileContent, newUrls) {
  const startToken = 'const INITIAL_STUDENTS = [';
  const startIdx = fileContent.indexOf(startToken);
  if (startIdx === -1) throw new Error('INITIAL_STUDENTS block not found');
  const afterStart = fileContent.slice(startIdx);
  const endIdxInAfter = afterStart.indexOf('];');
  if (endIdxInAfter === -1) throw new Error('End of INITIAL_STUDENTS block not found');
  const block = afterStart.slice(0, endIdxInAfter + 2);
  let i = 0;
  const newBlock = block.replace(/rasm\s*:\s*"(?:[^"]*)"/g, match => {
    if (i >= newUrls.length) return match;
    const replacement = `rasm: "${newUrls[i++]}"`;
    return replacement;
  });
  return fileContent.slice(0, startIdx) + newBlock + afterStart.slice(endIdxInAfter + 2);
}

(async () => {
  try {
    console.log('Fetching images from', SOURCE_URL);
    const urls = await fetchTopStudentImages();
    if (!urls.length) {
      console.error('No suitable images found on page.');
      process.exit(1);
    }
    console.log('Found', urls.length, 'images. Updating database.js...');
    const file = fs.readFileSync(DB_PATH, 'utf8');
    const updated = replaceRasmBlock(file, urls);
    fs.writeFileSync(DB_PATH, updated, 'utf8');
    console.log('database.js updated with', urls.length, 'image URLs.');
  } catch (err) {
    console.error('Error:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
