// ── CONSTANTS ─────────────────────────────────────────
const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const EMP_COLORS = [
  { bg: "#dbeafe", tx: "#1e3a8a" },
  { bg: "#dcfce7", tx: "#14532d" },
  { bg: "#fef9c3", tx: "#713f12" },
  { bg: "#fce7f3", tx: "#831843" },
  { bg: "#e0e7ff", tx: "#312e81" },
  { bg: "#d1fae5", tx: "#064e3b" },
  { bg: "#ffe4e6", tx: "#881337" },
  { bg: "#f3e8ff", tx: "#581c87" },
];

const SHIFT_STYLES = [
  { bg: "#fef3c7", tx: "#92400e", br: "#fde68a" },
  { bg: "#dbeafe", tx: "#1e3a8a", br: "#bfdbfe" },
  { bg: "#ede9fe", tx: "#3730a3", br: "#c4b5fd" },
  { bg: "#dcfce7", tx: "#14532d", br: "#bbf7d0" },
  { bg: "#f1f5f9", tx: "#334155", br: "#cbd5e1" },
  { bg: "#fee2e2", tx: "#7f1d1d", br: "#fecaca" },
];

// ── STATE ──────────────────────────────────────────────
let empIdSeq = 6;
let shiftIdSeq = 7;
let currentYear, currentMonth;
let schedule = {};
let holidays = {};

let EMPLOYEES = [
  { id: 1, name: "Ana Souza", role: "Caixa", color: 0 },
  { id: 2, name: "Carlos Lima", role: "Chef", color: 1 },
  { id: 3, name: "Marta Dias", role: "Garçonete", color: 2 },
  { id: 4, name: "João Silva", role: "Barman", color: 3 },
  { id: 5, name: "Paula Ramos", role: "Cozinheira", color: 4 },
];

let SHIFTS = [
  { id: "s1", label: "Manhã", sub: "6–14h", style: 0 },
  { id: "s2", label: "Tarde", sub: "14–22h", style: 1 },
  { id: "s3", label: "Noite", sub: "22–6h", style: 2 },
  { id: "s4", label: "Partido", sub: "8–12 / 16–20h", style: 3 },
  { id: "s5", label: "Folga", sub: "dia livre", style: 4 },
  { id: "s6", label: "Férias", sub: "período", style: 5 },
];

// const FERIADOS_BR = [
// ["2025-01-01","Confraternização Universal"],["2025-03-03","Carnaval"],["2025-03-04","Carnaval"],
// ["2025-04-18","Sexta-feira Santa"],["2025-04-21","Tiradentes"],["2025-05-01","Dia do Trabalho"],
// ["2025-06-19","Corpus Christi"],["2025-09-07","Independência do Brasil"],
// ["2025-10-12","Nossa Senhora Aparecida"],["2025-11-02","Finados"],
// ["2025-11-15","Proclamação da República"],["2025-12-25","Natal"],
// ["2026-01-01","Confraternização Universal"],["2026-02-16","Carnaval"],["2026-02-17","Carnaval"],
// ["2026-04-03","Sexta-feira Santa"],["2026-04-21","Tiradentes"],["2026-05-01","Dia do Trabalho"],
// ["2026-06-04","Corpus Christi"],["2026-09-07","Independência do Brasil"],
// ["2026-10-12","Nossa Senhora Aparecida"],["2026-11-02","Finados"],
// ["2026-11-15","Proclamação da República"],["2026-12-25","Natal"],
// ];
// FERIADOS_BR.forEach(([d,n]) => { holidays[d] = n; });
//
// ── HELPERS ────────────────────────────────────────────
function dateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function key(eId, ds) {
  return `${eId}_${ds}`;
}
function getEmpColor(idx) {
  return EMP_COLORS[idx % EMP_COLORS.length];
}
function getShiftStyle(idx) {
  return SHIFT_STYLES[idx % SHIFT_STYLES.length];
}

function chipStyleStr(s) {
  const st = getShiftStyle(s.style);
  return `background:${st.bg};color:${st.tx};border-color:${st.br}`;
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

// ── NAVIGATION ─────────────────────────────────────────
function initDate() {
  const n = new Date();
  currentYear = n.getFullYear();
  currentMonth = n.getMonth();
}
function prevMonth() {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  render();
}
function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  render();
}
function goToday() {
  initDate();
  render();
}

// ── EMPLOYEES ──────────────────────────────────────────
function renderEmpList() {
  const list = document.getElementById("empList");
  list.innerHTML = "";
  if (!EMPLOYEES.length) {
    list.innerHTML =
      '<div class="no-items">Nenhum funcionário cadastrado</div>';
  }
  EMPLOYEES.forEach((emp) => {
    const c = getEmpColor(emp.color);
    const initials = emp.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const row = document.createElement("div");
    row.className = "edit-row";
    row.innerHTML = `
      <div class="emp-dot" style="background:${c.bg};color:${c.tx}">${initials}</div>
      <input type="text" value="${emp.name}" data-empid="${emp.id}" data-field="name"
             onchange="updateEmp(this)" onblur="updateEmp(this)">
      <input type="text" value="${emp.role}" data-empid="${emp.id}" data-field="role"
             onchange="updateEmp(this)" onblur="updateEmp(this)" class="role-input">
      <button class="rm-btn" onclick="removeEmployee(${emp.id})" title="Remover">×</button>
    `;
    list.appendChild(row);
  });
  document.getElementById("empCount").textContent = EMPLOYEES.length;
}

function updateEmp(input) {
  const id = parseInt(input.dataset.empid);
  const field = input.dataset.field;
  const emp = EMPLOYEES.find((e) => e.id === id);
  if (emp && input.value.trim()) {
    emp[field] = input.value.trim();
    render();
  }
}

function addEmployee() {
  const name = document.getElementById("newEmpName").value.trim();
  const role = document.getElementById("newEmpRole").value.trim();
  if (!name) {
    showToast("Digite o nome do funcionário");
    return;
  }
  EMPLOYEES.push({
    id: empIdSeq++,
    name,
    role: role || "—",
    color: EMPLOYEES.length,
  });
  document.getElementById("newEmpName").value = "";
  document.getElementById("newEmpRole").value = "";
  renderEmpList();
  render();
}

function removeEmployee(id) {
  if (!confirm("Remover funcionário e todos os seus turnos?")) return;
  EMPLOYEES = EMPLOYEES.filter((e) => e.id !== id);
  Object.keys(schedule).forEach((k) => {
    if (k.startsWith(id + "_")) delete schedule[k];
  });
  renderEmpList();
  render();
}

// ── SHIFTS ─────────────────────────────────────────────
function renderShiftList() {
  const list = document.getElementById("shiftList");
  list.innerHTML = "";
  SHIFTS.forEach((s) => {
    const st = getShiftStyle(s.style);
    const row = document.createElement("div");
    row.className = "edit-row";
    row.innerHTML = `
      <div class="shift-dot" style="background:${st.bg};border:1px solid ${st.br}"></div>
      <input type="text" value="${s.label}" data-sid="${s.id}" data-field="label"
             onchange="updateShift(this)" onblur="updateShift(this)">
      <input type="text" value="${s.sub}" data-sid="${s.id}" data-field="sub"
             onchange="updateShift(this)" onblur="updateShift(this)" class="role-input">
      <button class="rm-btn" onclick="removeShift('${s.id}')" title="Remover">×</button>
    `;
    list.appendChild(row);
  });
  document.getElementById("shiftCount").textContent = SHIFTS.length;
  renderPalette();
  renderLegend();
}

function updateShift(input) {
  const id = input.dataset.sid;
  const field = input.dataset.field;
  const s = SHIFTS.find((x) => x.id === id);
  if (s && input.value.trim()) {
    s[field] = input.value.trim();
    renderShiftList();
    render();
  }
}

function addShift() {
  const label = document.getElementById("newShiftLabel").value.trim();
  const sub = document.getElementById("newShiftSub").value.trim();
  if (!label) {
    showToast("Digite o nome do turno");
    return;
  }
  SHIFTS.push({
    id: "s" + shiftIdSeq++,
    label,
    sub: sub || "",
    style: SHIFTS.length,
  });
  document.getElementById("newShiftLabel").value = "";
  document.getElementById("newShiftSub").value = "";
  renderShiftList();
  render();
}

function removeShift(id) {
  SHIFTS = SHIFTS.filter((s) => s.id !== id);
  Object.keys(schedule).forEach((k) => {
    if (schedule[k]) {
      schedule[k] = schedule[k].filter((sid) => sid !== id);
      if (!schedule[k].length) delete schedule[k];
    }
  });
  renderShiftList();
  render();
}

function renderPalette() {
  const c = document.getElementById("shiftsPalette");
  c.innerHTML = "";
  SHIFTS.forEach((s) => {
    const chip = document.createElement("div");
    chip.className = "shift-chip";
    chip.setAttribute("style", chipStyleStr(s));
    chip.draggable = true;
    chip.innerHTML = `<b>${s.label}</b>&nbsp;<span style="opacity:.7;font-weight:400">${s.sub}</span>`;
    chip.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("shiftId", s.id);
      e.dataTransfer.setData("source", "palette");
    });
    c.appendChild(chip);
  });
}

function renderLegend() {
  const leg = document.getElementById("legend");
  leg.innerHTML =
    SHIFTS.map((s) => {
      const st = getShiftStyle(s.style);
      return `<div class="legend-item">
      <div class="legend-dot" style="background:${st.bg};border:1px solid ${st.br}"></div>
      ${s.label}
    </div>`;
    }).join("") +
    `<div class="legend-item">
    <div class="legend-dot" style="background:#fde68a"></div>Feriado
  </div>`;
}

// ── HOLIDAYS ───────────────────────────────────────────
function addHoliday() {
  const d = document.getElementById("hDate").value;
  const n = document.getElementById("hName").value.trim();
  if (!d || !n) {
    showToast("Preencha data e nome do feriado");
    return;
  }
  holidays[d] = n;
  document.getElementById("hDate").value = "";
  document.getElementById("hName").value = "";
  renderHolidayList();
  render();
}

function removeHoliday(ds) {
  delete holidays[ds];
  renderHolidayList();
  render();
}

function renderHolidayList() {
  const list = document.getElementById("holidayList");
  const sorted = Object.entries(holidays).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  document.getElementById("holidayCount").textContent = sorted.length;
  if (!sorted.length) {
    list.innerHTML = '<div class="no-items">Nenhum feriado cadastrado</div>';
    return;
  }
  list.innerHTML = sorted
    .map(([ds, name]) => {
      const [y, m, d] = ds.split("-");
      return `<div class="holiday-item">
      <span class="hdate">${d}/${m}/${y}</span>
      <span class="hname">${name}</span>
      <button class="rm-btn" onclick="removeHoliday('${ds}')">×</button>
    </div>`;
    })
    .join("");
}

// ── EXPORT / IMPORT ────────────────────────────────────

// Save full state as JSON
function exportJSON() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    employees: EMPLOYEES,
    shifts: SHIFTS,
    holidays,
    schedule,
    meta: { empIdSeq, shiftIdSeq },
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const month = String(currentMonth + 1).padStart(2, "0");
  a.href = url;
  a.download = `escala-${currentYear}-${month}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Escala salva como JSON ✓");
}

// Trigger file picker
function importJSON() {
  document.getElementById("importInput").click();
}

// Load JSON file
function handleImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.version || !data.employees || !data.shifts) {
        showToast("Arquivo inválido");
        return;
      }
      EMPLOYEES = data.employees;
      SHIFTS = data.shifts;
      holidays = data.holidays || {};
      schedule = data.schedule || {};
      empIdSeq = data.meta?.empIdSeq || EMPLOYEES.length + 1;
      shiftIdSeq = data.meta?.shiftIdSeq || SHIFTS.length + 1;
      renderEmpList();
      renderShiftList();
      renderHolidayList();
      render();
      showToast("Escala importada com sucesso ✓");
    } catch {
      showToast("Erro ao ler o arquivo JSON");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

// Export to CSV for Excel
function exportCSV() {
  const weeks = getWeeks(currentYear, currentMonth);
  const allDates = weeks.flat().filter((d) => d.getMonth() === currentMonth);

  const headers = [
    "Funcionário",
    "Cargo",
    ...allDates.map(
      (d) =>
        `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
    ),
  ];

  const rows = EMPLOYEES.map((emp) => {
    const c = getEmpColor(emp.color);
    const cols = [emp.name, emp.role];
    allDates.forEach((d) => {
      const ds = dateStr(d.getFullYear(), d.getMonth(), d.getDate());
      if (holidays[ds]) {
        cols.push("FERIADO");
      } else {
        const k = key(emp.id, ds);
        const assigned = (schedule[k] || [])
          .map((sid) => SHIFTS.find((s) => s.id === sid)?.label || "")
          .filter(Boolean)
          .join(" + ");
        cols.push(assigned || "");
      }
    });
    return cols;
  });

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const month = String(currentMonth + 1).padStart(2, "0");
  a.href = url;
  a.download = `escala-${currentYear}-${month}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("CSV exportado para Excel ✓");
}

// ── CALENDAR ───────────────────────────────────────────
function getWeeks(y, m) {
  const first = new Date(y, m, 1);
  const last = new Date(y, m + 1, 0);
  const weeks = [];
  let cur = new Date(first);
  const dow = cur.getDay();
  if (dow !== 1) cur.setDate(cur.getDate() - ((dow + 6) % 7));
  while (cur <= last) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

function makeChip(shift, empId, ds) {
  const chip = document.createElement("div");
  chip.className = "shift-chip";
  chip.setAttribute("style", chipStyleStr(shift));
  chip.draggable = true;
  chip.innerHTML = `<b>${shift.label}</b>&nbsp;<span style="opacity:.7;font-weight:400">${shift.sub}</span><button class="chip-rm">×</button>`;
  chip.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("shiftId", shift.id);
    e.dataTransfer.setData("source", "cell");
    e.dataTransfer.setData("sourceEmp", String(empId));
    e.dataTransfer.setData("sourceDate", ds);
  });
  chip.querySelector(".chip-rm").addEventListener("click", (ev) => {
    ev.stopPropagation();
    const k = key(empId, ds);
    schedule[k] = (schedule[k] || []).filter((sid) => sid !== shift.id);
    if (!schedule[k].length) delete schedule[k];
    render();
  });
  return chip;
}

function render() {
  document.getElementById("monthTitle").textContent =
    `${MESES[currentMonth]} ${currentYear}`;

  const today = new Date();
  const todayStr = dateStr(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const weeks = getWeeks(currentYear, currentMonth);
  const body = document.getElementById("calBody");
  body.innerHTML = "";

  weeks.forEach((week, wi) => {
    const block = document.createElement("div");
    block.className = "week-block";

    const wh = document.createElement("div");
    wh.className = "week-header";
    const ws = week[0],
      we = week[6];
    wh.textContent = `SEMANA ${wi + 1}  ·  ${ws.getDate()}/${ws.getMonth() + 1} — ${we.getDate()}/${we.getMonth() + 1}`;
    block.appendChild(wh);

    const table = document.createElement("table");
    table.className = "week-table";

    // thead
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const thEmp = document.createElement("th");
    thEmp.className = "emp-head col-emp";
    thEmp.textContent = "Funcionário";
    headRow.appendChild(thEmp);

    week.forEach((d, di) => {
      const ds = dateStr(d.getFullYear(), d.getMonth(), d.getDate());
      const isToday = ds === todayStr;
      const isHoliday = !!holidays[ds];
      const inMonth = d.getMonth() === currentMonth;
      const th = document.createElement("th");
      if (isToday) th.classList.add("th-today");
      if (isHoliday) th.classList.add("th-holiday");
      const dayColor = inMonth ? "" : "opacity:.4";
      let inner = `<div style="${dayColor}">${DIAS[di]}</div><div style="font-size:13px;font-weight:${isToday ? "500" : "400"};${dayColor}">${d.getDate()}</div>`;
      if (isHoliday)
        inner += `<div class="th-holiday-name">${holidays[ds]}</div>`;
      th.innerHTML = inner;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    // tbody
    const tbody = document.createElement("tbody");
    EMPLOYEES.forEach((emp) => {
      const c = getEmpColor(emp.color);
      const tr = document.createElement("tr");

      const tdEmp = document.createElement("td");
      tdEmp.className = "emp-cell";
      const initials = emp.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      tdEmp.innerHTML = `
        <span class="emp-avatar" style="background:${c.bg};color:${c.tx}">${initials}</span>
        <span class="emp-info">
          <div class="emp-name-label">${emp.name}</div>
          <div class="emp-role-label">${emp.role}</div>
        </span>`;
      tr.appendChild(tdEmp);

      week.forEach((d) => {
        const ds = dateStr(d.getFullYear(), d.getMonth(), d.getDate());
        const inMonth = d.getMonth() === currentMonth;
        const isToday = ds === todayStr;
        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
        const isHoliday = !!holidays[ds];

        const td = document.createElement("td");
        td.className = "day-cell";
        if (isToday) td.classList.add("today-col");
        else if (isHoliday) td.classList.add("holiday-col");
        else if (isWeekend) td.classList.add("weekend-col");
        if (!inMonth) td.style.opacity = "0.3";

        if (isHoliday) {
          const banner = document.createElement("div");
          banner.className = "holiday-banner";
          banner.textContent = holidays[ds];
          td.appendChild(banner);
        } else {
          const zone = document.createElement("div");
          zone.className = "drop-zone";
          zone.dataset.emp = emp.id;
          zone.dataset.date = ds;

          (schedule[key(emp.id, ds)] || []).forEach((sid) => {
            const shift = SHIFTS.find((s) => s.id === sid);
            if (shift) zone.appendChild(makeChip(shift, emp.id, ds));
          });

          zone.addEventListener("dragover", (e) => {
            e.preventDefault();
            zone.classList.add("drag-over");
          });
          zone.addEventListener("dragleave", () =>
            zone.classList.remove("drag-over"),
          );
          zone.addEventListener("drop", (e) => {
            e.preventDefault();
            zone.classList.remove("drag-over");
            const shiftId = e.dataTransfer.getData("shiftId");
            const source = e.dataTransfer.getData("source");
            const srcEmp = e.dataTransfer.getData("sourceEmp");
            const srcDate = e.dataTransfer.getData("sourceDate");

            if (source === "cell") {
              const srcKey = key(srcEmp, srcDate);
              if (schedule[srcKey]) {
                schedule[srcKey] = schedule[srcKey].filter(
                  (s) => s !== shiftId,
                );
                if (!schedule[srcKey].length) delete schedule[srcKey];
              }
            }

            const destKey = key(emp.id, ds);
            if (!schedule[destKey]) schedule[destKey] = [];
            if (!schedule[destKey].includes(shiftId))
              schedule[destKey].push(shiftId);
            render();
          });

          td.appendChild(zone);
        }

        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    block.appendChild(table);
    body.appendChild(block);
  });
}

// ── INIT ───────────────────────────────────────────────
initDate();
renderEmpList();
renderShiftList();
renderHolidayList();
render();


