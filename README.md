### LLM Demos

A place to explore some work with LLMs.

Start with [this data](https://raw.githubusercontent.com/dwillis/jour405/refs/heads/main/data/md_pres_county.csv).





Ask User
Completed with input: {
  "message": "The CSV doesn't list parties. I'm confident Moore is Democratic (blue) and Cox is Republican (red), but I don't know which parties Ellis and White represent. How should I handle them?",
  "requestedSchema": {
    "properties": {
      "ellis": {
        "type": "string",
        "title": "Ellis's party",
        "enum": [
          "Libertarian",
          "Green",
          "Unaffiliated",
          "Other"
        ],
        "default": "Libertarian"
      },
      "white": {
        "type": "string",
        "title": "White's party",
        "enum": [
          "Libertarian",
          "Green",
          "Unaffiliated",
          "Other"
        ],
        "default": "Green"
      }
    }
  }
}

Ran terminal command: cd /workspaces/llm-demos/md-results && python - <<'EOF'
import re
p='script.js'
s=open(p).read()
s=s.replace('''  { key: "moore", name: "Moore" },
  { key: "cox", name: "Cox" },
  { key: "ellis", name: "Ellis" },
  { key: "white", name: "White" },
  { key: "others", name: "Others" },''','''  { key: "moore", name: "Moore", party: "Democratic", color: "#1f5fbf" },
  { key: "cox", name: "Cox", party: "Republican", color: "#c62828" },
  { key: "ellis", name: "Ellis", party: "Green", color: "#2e8b3d" },
  { key: "white", name: "White", party: "Working Class", color: "#e07b00" },
  { key: "others", name: "Others", party: "", color: "#8a8f98" },''')
open(p,'w').write(s)
EOF

Read , lines 48 to 105
Completed with input: {
  "path": "/workspaces/llm-demos/md-results/script.js",
  "view_range": [
    48,
    105
  ]
}

Ran terminal command: cd /workspaces/llm-demos/md-results && python - <<'EOF'
s=open('script.js').read()
i=s.index('function barCell')
j=s.index('const rows = parseCSV')
new='''function winnerOf(counts) {
  return CANDIDATES.filter((c) => c.key !== "others").reduce((a, b) =>
    counts[b.key] > counts[a.key] ? b : a
  );
}

function candidateCell(c, isWinner) {
  const party = c.party ? `<span class="party">${c.party}</span>` : "";
  const badge = isWinner ? `<span class="badge">Winner</span>` : "";
  return `<td><span class="swatch" style="background:${c.color}"></span><strong>${c.name}</strong>${party}${badge}</td>`;
}

function barCell(pct, color) {
  return `<td class="bar-col"><div class="bar"><div class="fill" style="width:${pct}%;background:${color}"></div></div></td>`;
}

function renderWinner(id, c) {
  const el = document.getElementById(id);
  el.textContent = `Winner: ${c.name}${c.party ? " (" + c.party + ")" : ""}`;
  el.style.borderColor = c.color;
  el.style.color = c.color;
}

function renderState(rows) {
  const totals = { total: 0 };
  CANDIDATES.forEach((c) => (totals[c.key] = 0));
  rows.forEach((r) => {
    totals.total += r.total;
    CANDIDATES.forEach((c) => (totals[c.key] += r[c.key]));
  });

  const winner = winnerOf(totals);
  renderWinner("state-winner", winner);
  document.getElementById("state-total").textContent =
    `Total votes: ${fmtNum(totals.total)}`;
  document.querySelector("#state-table tbody").innerHTML = CANDIDATES.map((c) => {
    const pct = (totals[c.key] / totals.total) * 100;
    return `<tr class="${c === winner ? "winner-row" : ""}">${candidateCell(c, c === winner)}<td class="num">${fmtNum(totals[c.key])}</td><td class="num">${fmtPct(pct)}</td>${barCell(pct, c.color)}</tr>`;
  }).join("");
}

function renderCounty(row) {
  const winner = winnerOf(row);
  renderWinner("county-winner", winner);
  document.getElementById("county-total").textContent =
    `Total votes: ${fmtNum(row.total)}`;
  document.querySelector("#county-table tbody").innerHTML = CANDIDATES.map((c) => {
    const pct = (row[c.key] / row.total) * 100;
    return `<tr class="${c === winner ? "winner-row" : ""}">${candidateCell(c, c === winner)}<td class="num">${fmtPct(pct)}</td>${barCell(pct, c.color)}</tr>`;
  }).join("");
}

'''
s=s[:i]+new+s[j:]
s=s.replace('''  .map((r, i) => `<option value="${i}">${r.jurisdiction}</option>`)''','''  .map((r, i) => `<option value="${i}">${r.jurisdiction} (${winnerOf(r).name})</option>`)''')
open('script.js','w').write(s)

h=open('index.html').read()
h=h.replace('<p class="total" id="state-total"></p>','<p class="winner" id="state-winner"></p>\n      <p class="total" id="state-total"></p>')
h=h.replace('<p class="total" id="county-total"></p>','<p class="winner" id="county-winner"></p>\n      <p class="total" id="county-total"></p>')
open('index.html','w').write(h)

c=open('styles.css').read()
c=c.replace('''.fill {
  background: #2f6db5;
  height: 100%;
}''','''.fill {
  height: 100%;
}

.swatch {
  display: inline-block;
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 3px;
  margin-right: 0.5rem;
  vertical-align: middle;
}

.party {
  margin-left: 0.4rem;
  color: #666;
  font-size: 0.85rem;
}

.badge {
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  background: #222;
  color: #fff;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
}

.winner {
  display: inline-block;
  margin: 0.25rem 0 0;
  padding: 0.3rem 0.75rem;
  border: 2px solid;
  border-radius: 6px;
  font-weight: 700;
}

.winner-row {
  background: #f7f9fc;
}''')
open('styles.css','w').write(c)
EOF
node --check script.js && curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/script.js
node -e '
const fs=require("fs");const s=fs.readFileSync("script.js","utf8").replace(/const rows[\s\S]*$/,"");
eval(s+";rows=parseCSV(CSV);console.log(rows.map(r=>r.jurisdiction+\":\"+winnerOf(r).name).join(\", \"))")'

The page now shows each candidate's party in a party color, and it marks the winner statewide and in each county. I checked the winner logic in Node, but I haven't looked at the page in a browser. The preview server is still running at http://127.0.0.1:8000/, so a refresh will pick up the changes.

- **Party colors:**

| Candidate | Party | Color |
|---|---|---|
| Moore | Democratic | blue |
| Cox | Republican | red |
| Ellis | Green | green |
| White | Working Class | orange |
| Others | none | gray |

  Each candidate's color swatch, bar and party label appear in both tables. I took Moore as Democratic and Cox as Republican from my own knowledge, not from the CSV. You told me Ellis and White.
- **Winners:**
  - **Banners:** a "Winner: Name (Party)" banner sits above each table, tinted in the winner's color.
  - **Table rows:** the winning row gets a "Winner" badge.
  - **Statewide:** Moore wins statewide.
  - **Counties:** Cox wins 17 counties and Moore wins 7, including Baltimore City, Montgomery and Prince George's. The drop-down also lists the winner after each county name, like "Allegany (Cox)".
  - **"Others":** it is never counted as the winner.

The changes are in `index.html`, `script.js` and `styles.css`.