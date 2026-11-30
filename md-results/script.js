// Embedded so the page works when opened directly from disk.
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
  { key: "moore", name: "Moore", party: "Democratic", color: "#1769aa" },
  { key: "cox", name: "Cox", party: "Republican", color: "#c62828" },
  { key: "ellis", name: "Ellis", party: "Green", color: "#25833b" },
  { key: "white", name: "White", party: "Working Class", color: "#b55b00" },
  { key: "others", name: "Others", party: "", color: "#737b86" },
];

function parseCSV(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const columns = header.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return Object.fromEntries(columns.map((column, index) => [
      column,
      column === "jurisdiction" ? values[index] : Number(values[index]),
    ]));
  });
}

const formatNumber = (number) => number.toLocaleString("en-US");
const formatPercent = (number) => `${number.toFixed(1)}%`;

function winnerOf(results) {
  return CANDIDATES
    .filter((candidate) => candidate.key !== "others")
    .reduce((winner, candidate) =>
      results[candidate.key] > results[winner.key] ? candidate : winner
    );
}

function renderWinner(elementId, candidate) {
  const element = document.getElementById(elementId);
  element.textContent = `Winner: ${candidate.name}${candidate.party ? ` · ${candidate.party}` : ""}`;
  element.style.setProperty("--winner-color", candidate.color);
}

function renderCandidateCell(candidate, winner) {
  const cell = document.createElement("td");
  cell.className = "candidate-cell";

  const name = document.createElement("strong");
  name.className = "candidate-name";
  name.textContent = candidate.name;
  name.style.color = candidate.color;
  cell.append(name);

  if (candidate.party) {
    const party = document.createElement("span");
    party.className = "party";
    party.textContent = candidate.party;
    cell.append(party);
  }

  if (candidate === winner) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "Winner";
    cell.append(badge);
  }
  return cell;
}

function renderBarCell(percent, candidate) {
  const cell = document.createElement("td");
  cell.className = "bar-col";
  const track = document.createElement("div");
  track.className = "bar";
  track.setAttribute("role", "img");
  track.setAttribute("aria-label", `${formatPercent(percent)} of votes`);
  const fill = document.createElement("div");
  fill.className = "fill";
  fill.style.width = `${percent}%`;
  fill.style.backgroundColor = candidate.color;
  track.append(fill);
  cell.append(track);
  return cell;
}

function renderRows(tableId, results, total, showVotes) {
  const winner = winnerOf(results);
  const body = document.querySelector(`#${tableId} tbody`);
  body.replaceChildren(...CANDIDATES.map((candidate) => {
    const percent = (results[candidate.key] / total) * 100;
    const row = document.createElement("tr");
    if (candidate === winner) row.className = "winner-row";

    row.append(renderCandidateCell(candidate, winner));
    if (showVotes) {
      const votes = document.createElement("td");
      votes.className = "num";
      votes.textContent = formatNumber(results[candidate.key]);
      row.append(votes);
    }

    const share = document.createElement("td");
    share.className = "num";
    share.textContent = formatPercent(percent);
    row.append(share, renderBarCell(percent, candidate));
    return row;
  }));
  return winner;
}

const rows = parseCSV(CSV);
const statewide = { total: 0 };
CANDIDATES.forEach((candidate) => {
  statewide[candidate.key] = 0;
});
rows.forEach((row) => {
  statewide.total += row.total;
  CANDIDATES.forEach((candidate) => {
    statewide[candidate.key] += row[candidate.key];
  });
});

const stateWinner = renderRows("state-table", statewide, statewide.total, true);
renderWinner("state-winner", stateWinner);
document.getElementById("state-total").textContent =
  `${formatNumber(statewide.total)} total votes`;

const countySelect = document.getElementById("county-select");
rows.forEach((row, index) => {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = row.jurisdiction;
  countySelect.append(option);
});

function renderCounty(index) {
  const county = rows[index];
  const winner = renderRows("county-table", county, county.total, false);
  renderWinner("county-winner", winner);
  document.getElementById("county-total").textContent =
    `${formatNumber(county.total)} total votes`;
}

countySelect.addEventListener("change", () => {
  renderCounty(Number(countySelect.value));
});
renderCounty(0);