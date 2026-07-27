import fs from 'fs';

try {
  const filePath = 'C:\\Users\\DELL\\.gemini\\antigravity\\brain\\04d215d8-eb9e-42c9-99ee-8ef59adfa551\\.system_generated\\steps\\80\\content.md';
  const content = fs.readFileSync(filePath, 'utf8');

  // Search for drive ids and nearby text
  const idRegex = /1[a-zA-Z0-9_-]{32}/g;
  const ids = Array.from(new Set(content.match(idRegex) || [])).filter(id => id !== '1ohwcWrpg8gsVe0YhKJFhV4qNjjXIyv4U');

  console.log(`Found ${ids.length} unique drive IDs:`);
  console.log(ids);
} catch (e) {
  console.error(e);
}
