// Data from GG26-governor.csv, embedded so the page works when opened directly from disk.
const CSV = `jurisdiction,moore,cox,ellis,white,others,total
Allegany,7139,13859,364,499,22,21883
Anne Arundel,132005,90520,5106,4425,932,232988
Baltimore City,144773,15363,5699,5207,428,171470
Baltimore County,187096,102461,7133,6898,993,304581
Calvert,17408,20722,849,778,96,39853
Caroline,3427,7882,207,255,25,11796
Carroll,26386,44749,1648,1331,241,74355
Cecil,12706,21441,643,780,51,35621
Charles,50882,16324,1319,1559,131,70215
Dorchester,5139,7369,183,353,15,13059
Frederick,67111,44816,2513,1867,221,116528
Garrett,2539,8044,119,218,12,10932
Harford,46994,59315,2372,2241,290,111212
Howard,99539,33909,3804,2286,422,139960
Kent,4158,4403,159,150,13,8883
Montgomery,311044,62211,7043,5245,911,386454
Prince George's,275478,20648,5877,5539,834,308376
Queen Anne's,8503,15291,481,407,59,24741
Saint Mary's,17412,22923,910,1075,68,42388
Somerset,2979,4351,87,178,6,7601
Talbot,8908,9106,266,238,49,18567
Washington,20779,27383,1010,1019,76,50267
Wicomico,16286,16400,642,848,54,34230
Worcester,9190,14566,392,467,30,24645`;

const CANDIDATES = [
  { key: "moore", name: "Moore", party: "Democratic", color: "#1f5fbf" },
  { key: "cox", name: "Cox", party: "Republican", color: "#c62828" },
  { key: "ellis", name: "Ellis", party: "Green", color: "#2e8b3d" },
  { key: "white", name: "White", party: "Working Class", color: "#e07b00" },
  { key: "others", name: "Others", party: "", color: "#8a8f98" },
];

function parseCSV(text) {
  const [header, ...lines] = text.trim().split("\n");
  const cols = header.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    const row = {};
    cols.forEach((col, i) => {
      row[col] = col === "jurisdiction" ? values[i] : Number(values[i]);
    });
    return row;
  });
}

const fmtNum = (n) => n.toLocaleString("en-US");
const fmtPct = (n) => n.toFixed(1) + "%";

function winnerOf(counts) {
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

const rows = parseCSV(CSV);
const select = document.getElementById("county-select");

select.innerHTML = rows
  .map((r, i) => `<option value="${i}">${r.jurisdiction} (${winnerOf(r).name})</option>`)
  .join("");
select.addEventListener("change", () => renderCounty(rows[select.value]));

renderState(rows);
renderCounty(rows[0]);
