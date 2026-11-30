### LLM Demos

A place to explore some work with LLMs.

Start with [this data](https://raw.githubusercontent.com/dwillis/jour405/refs/heads/main/data/md_pres_county.csv).


I’ll inspect the provided CSV and existing page assets, then build the three-file site and verify the county selection and statewide totals.

Find files matching `md-results/**/*`

Read 
Completed with input: {
  "path": "/workspaces/llms-demo/md-results/styles.css"
}

Ran terminal command: git status --short

Read 
Completed with input: {
  "path": "/workspaces/llms-demo/md-results/index.html"
}

Read 
Completed with input: {
  "path": "/workspaces/llms-demo/md-results/script.js"
}

Read 
Completed with input: {
  "path": "/workspaces/llms-demo/md-results/GG26-governor.csv"
}

Ran terminal command: git --no-pager diff -- md-results/index.html md-results/script.js md-results/styles.css README.md

The existing page already contains a complete implementation and the requested CSV data is embedded so the site can run directly from disk. I’m checking the party labels, arithmetic, and existing edits before deciding whether any small correction is needed.

Ran terminal command: git --no-pager diff --stat -- md-results/index.html md-results/script.js md-results/styles.css && git --no-pager diff -- md-results/index.html md-results/script.js md-results/styles.css | sed -n '1,240p'

Ran terminal command: node --check md-results/script.js && node - <<'NODE'
const fs = require('fs');
const csv = fs.readFileSync('md-results/GG26-governor.csv', 'utf8').trim().split(/\r?\n/);
const headers = csv.shift().split(',');
const rows = csv.map(line => Object.fromEntries(line.split(',').map((value, i) => [headers[i], i === 0 ? value : Number(value)])));
const sums = Object.fromEntries(headers.slice(1).map(key => [key, rows.reduce((sum, row) => sum + row[key], 0)]));
console.log({ counties: rows.length, sums, stateWinner: ['moore', 'cox', 'ellis', 'white'].sort((a,b) => sums[b]-sums[a])[0] });
console.log('County totals match candidate sum:', rows.every(row => headers.slice(1, -1).reduce((sum, key) => sum + row[key], 0) === row.total));
NODE

Ran terminal command: git --no-pager diff -- README.md | sed -n '1,100p'

Ask User
Completed with input: {
  "message": "The CSV has no party column. Moore and Cox are identified as Democratic and Republican, but Ellis and White’s affiliations aren’t established by the data. Which party should I use for each so I can apply the correct party colors and labels?",
  "requestedSchema": {
    "properties": {
      "ellis": {
        "type": "string",
        "title": "Ellis's party",
        "enum": [
          "Green",
          "Libertarian",
          "Working Class",
          "Unaffiliated",
          "Other / unknown"
        ],
        "default": "Other / unknown"
      },
      "white": {
        "type": "string",
        "title": "White's party",
        "enum": [
          "Green",
          "Libertarian",
          "Working Class",
          "Unaffiliated",
          "Other / unknown"
        ],
        "default": "Other / unknown"
      }
    }
  }
}

Ran terminal command: node - <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const source = fs.readFileSync('md-results/script.js', 'utf8');
const csvFile = fs.readFileSync('md-results/GG26-governor.csv', 'utf8').trim();
const embedded = source.match(/const CSV = `([\s\S]*?)`;/)?.[1];
assert.equal(embedded, csvFile, 'embedded CSV must match the provided file');
class Element {
  constructor() { this.children = []; this.style = { setProperty() {} }; this.listeners = {}; this.value = ''; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  setAttribute() {}
  addEventListener(name, fn) { this.listeners[name] = fn; }
}
const ids = new Map();
const document = {
  getElementById(id) { if (!ids.has(id)) ids.set(id, new Element()); return ids.get(id); },
  createElement() { return new Element(); },
  querySelector(selector) { const id = selector.match(/^#([^ ]+)/)[1]; return this.getElementById(`${id}-body`); },
};
vm.runInNewContext(source, { document });
assert.match(ids.get('state-winner').textContent, /Winner: Moore/);
assert.equal(ids.get('state-total').textContent, '2,260,605 total votes');
assert.equal(ids.get('state-table-body').children.length, 5);
assert.equal(ids.get('county-select').children.length, 24);
assert.match(ids.get('county-winner').textContent, /Winner: Moore/);
ids.get('county-select').value = '1';
ids.get('county-select').listeners.change();
assert.equal(ids.get('county-total').textContent, '232,988 total votes');
assert.equal(ids.get('county-table-body').children[0].children[1].textContent, '56.7%');
console.log('Runtime checks passed: embedded CSV matches, statewide totals/winner render, and county selection updates.');
NODE
Tool execution failed with exit code 1

Ran terminal command: node - <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const source = fs.readFileSync('md-results/script.js', 'utf8');
const csvFile = fs.readFileSync('md-results/GG26-governor.csv', 'utf8').trim();
const embedded = source.match(/const CSV = `([\s\S]*?)`;/)?.[1];
assert.equal(embedded, csvFile, 'embedded CSV must match the provided file');
class Element {
  constructor() { this.children = []; this.style = { setProperty() {} }; this.listeners = {}; this.value = ''; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  setAttribute() {}
  addEventListener(name, fn) { this.listeners[name] = fn; }
}
const ids = new Map();
const document = {
  getElementById(id) { if (!ids.has(id)) ids.set(id, new Element()); return ids.get(id); },
  createElement() { return new Element(); },
  querySelector(selector) { const id = selector.match(/^#([^ ]+)/)[1]; return this.getElementById(`${id}-body`); },
};
vm.runInNewContext(source, { document });
assert.match(ids.get('state-winner').textContent, /Winner: Moore/);
assert.equal(ids.get('state-total').textContent, '2,260,605 total votes');
assert.equal(ids.get('state-table-body').children.length, 5);
assert.equal(ids.get('county-select').children.length, 24);
assert.match(ids.get('county-winner').textContent, /Winner: Cox/);
ids.get('county-select').value = '1';
ids.get('county-select').listeners.change();
assert.equal(ids.get('county-total').textContent, '232,988 total votes');
assert.match(ids.get('county-winner').textContent, /Winner: Moore/);
assert.equal(ids.get('county-table-body').children[0].children[1].textContent, '56.7%');
console.log('Runtime checks passed: embedded CSV matches, statewide totals/winner render, and county selection updates.');
NODE

The site in `index.html`, `script.js`, and `styles.css` displays statewide totals and candidate percentages, plus county results via a dropdown. It uses party colors, marks the winner statewide and by county, and keeps the CSV embedded so it works when opened directly.

Verified: the embedded data matches the CSV, the statewide winner is **Moore** (2,260,605 total votes), and selecting a county updates its results.


Because I had seen the method beforehand and anticipated the results, I had a clear picture of what I would do and what the outcome would be. With my results, I think the website performed quite well and didn't need any further adjustments. Having seen the professor's work before, I immediately asked the AI ​​tool to help me declare the winner and color-code the candidates to match their respective teams for better readability. In my opinion, it did a good job of displaying accurate information and presenting it in an easy-to-read format. I can't think of any other way to update this file, as it's already quite complete. Further editing might make it look cluttered. Another situation where this technique could be used is when reporting on air quality in a particular state. Instead of a statewide result like in an election, this report could use the statewide average air quality index and the current warning level. Colored bars, instead of the governors' names and their votes, would represent the air quality index and the percentage of days with good, average, alarming, or hazardous air quality. Green is safe, yellow is average, orange is alarming, and red is hazardous. For example, if the number of days with good air quality is 28/30, the green bar would correspond to 93.33%. Readers can select individual counties from a dropdown list, similar to the list of winners by county. After selection, the page displays the county's air quality index and the percentage of days exceeding safe levels.