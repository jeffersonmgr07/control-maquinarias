const STORAGE_KEYS = {
  user: "obra_user",
  machines: "obra_machines",
  partidas: "obra_partidas",
  records: "obra_records"
};

const money = (value) => `S/ ${Number(value || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const number = (value) => Number(value || 0).toLocaleString("es-PE", { maximumFractionDigits: 2 });

function initData() {
  if (!localStorage.getItem(STORAGE_KEYS.machines)) {
    localStorage.setItem(STORAGE_KEYS.machines, JSON.stringify(DEFAULT_MACHINES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.partidas)) {
    localStorage.setItem(STORAGE_KEYS.partidas, JSON.stringify(DEFAULT_PARTIDAS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.records)) {
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(DEFAULT_RECORDS));
  }
}

function getData(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUser() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || "null");
}

function requireAuth() {
  const page = location.pathname.split("/").pop() || "index.html";
  const publicPages = ["index.html", ""];
  if (!publicPages.includes(page) && !getUser()) {
    location.href = "index.html";
  }
}

function fillUserUI() {
  const user = getUser();
  if (!user) return;
  const roleBadge = document.getElementById("roleBadge");
  const userName = document.getElementById("userName");
  if (roleBadge) roleBadge.textContent = user.role;
  if (userName) userName.textContent = user.name;
}

function logoutHandlers() {
  document.querySelectorAll(".logout-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.user);
      location.href = "index.html";
    });
  });
}

function minutesBetween(start, end) {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return (eh * 60 + em) - (sh * 60 + sm);
}

function effectiveHours(record) {
  const gross = minutesBetween(record.start, record.end);
  const effectiveMinutes = Math.max(0, gross - Number(record.lunch || 0) - Number(record.stoppage || 0));
  return effectiveMinutes / 60;
}

function paidHours(record) {
  const gross = minutesBetween(record.start, record.end);
  return Math.max(0, gross - Number(record.lunch || 0)) / 60;
}

function recordCost(record, machine) {
  return paidHours(record) * Number(machine?.rate || 0);
}

function recordIncome(record, partida) {
  return Number(record.production || 0) * Number(partida?.price || 0);
}

function findMachine(id) {
  return getData(STORAGE_KEYS.machines).find((m) => m.id === id);
}

function findPartida(id) {
  return getData(STORAGE_KEYS.partidas).find((p) => p.id === id);
}

function statusByMargin(costUnit, price) {
  if (!price || !costUnit) return { label: "Sin dato", cls: "warn" };
  const ratio = costUnit / price;
  if (ratio <= 0.7) return { label: "Rentable", cls: "ok" };
  if (ratio <= 0.9) return { label: "Vigilar", cls: "warn" };
  return { label: "Riesgo", cls: "bad" };
}

function renderLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  document.querySelectorAll(".demo-users button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("username").value = btn.dataset.user;
      document.getElementById("password").value = btn.dataset.pass;
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const found = DEMO_USERS.find((u) => u.username === username && u.password === password);

    if (!found) {
      document.getElementById("loginError").textContent = "Usuario o contraseña incorrectos.";
      return;
    }

    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({
      username: found.username,
      name: found.name,
      role: found.role
    }));

    location.href = "dashboard.html";
  });
}

function renderDashboard() {
  const machineCards = document.getElementById("machineCards");
  if (!machineCards) return;

  const machines = getData(STORAGE_KEYS.machines);
  const partidas = getData(STORAGE_KEYS.partidas);
  const records = getData(STORAGE_KEYS.records);

  const totalProgrammed = machines.length * 8;
  const totalEffective = records.reduce((sum, r) => sum + effectiveHours(r), 0);
  const totalCost = records.reduce((sum, r) => sum + recordCost(r, findMachine(r.machineId)), 0);
  const totalIncome = records.reduce((sum, r) => sum + recordIncome(r, findPartida(r.partidaId)), 0);
  const totalMargin = totalIncome - totalCost;

  document.getElementById("kpiProgramadas").textContent = `${number(totalProgrammed)}h`;
  document.getElementById("kpiEfectivas").textContent = `${number(totalEffective)}h`;
  document.getElementById("kpiUso").textContent = `${number((totalEffective / totalProgrammed) * 100)}% de utilización`;
  document.getElementById("kpiCosto").textContent = money(totalCost);
  document.getElementById("kpiMargen").textContent = money(totalMargin);
  document.getElementById("kpiMargenPct").textContent = `${number((totalMargin / Math.max(totalIncome, 1)) * 100)}% sobre ingresos`;

  machineCards.innerHTML = machines.map((machine) => {
    const machineRecords = records.filter((r) => r.machineId === machine.id);
    const production = machineRecords.reduce((sum, r) => sum + Number(r.production || 0), 0);
    const hours = machineRecords.reduce((sum, r) => sum + effectiveHours(r), 0);
    const usePct = Math.min(100, (hours / 8) * 100);

    return `
      <article class="machine-card">
        <div class="machine-icon">${machine.icon}</div>
        <h3>${machine.name}</h3>
        <p>${machine.type} · ${machine.operator}</p>
        <p><strong>${number(hours)}h</strong> efectivas · <strong>${number(production)}</strong> producción</p>
        <div class="mini-progress"><span style="width:${usePct}%"></span></div>
      </article>
    `;
  }).join("");

  const partidaBars = document.getElementById("partidaBars");
  partidaBars.innerHTML = partidas.map((partida) => {
    const executed = records
      .filter((r) => r.partidaId === partida.id)
      .reduce((sum, r) => sum + Number(r.production || 0), 0);
    const pct = Math.min(100, (executed / partida.total) * 100);
    return `
      <div class="progress-item">
        <div class="progress-row">
          <strong>${partida.name}</strong>
          <span>${number(executed)} / ${number(partida.total)} ${partida.unit} · ${number(pct)}%</span>
        </div>
        <div class="progress-bar"><span style="width:${pct}%"></span></div>
      </div>
    `;
  }).join("");

  const rankingTable = document.getElementById("rankingTable");
  rankingTable.innerHTML = records.map((record) => {
    const machine = findMachine(record.machineId);
    const partida = findPartida(record.partidaId);
    const cost = recordCost(record, machine);
    const costUnit = cost / Math.max(Number(record.production || 0), 1);
    const status = statusByMargin(costUnit, partida?.price);
    return `
      <tr>
        <td>${machine?.icon || ""} ${machine?.name || record.machineId}</td>
        <td>${partida?.name || record.partidaId}</td>
        <td>${number(record.production)} ${partida?.unit || ""}</td>
        <td>${money(costUnit)} / ${partida?.unit || "u"}</td>
        <td><span class="status ${status.cls}">${status.label}</span></td>
      </tr>
    `;
  }).join("");

  const alerts = [];
  records.forEach((record) => {
    const machine = findMachine(record.machineId);
    const partida = findPartida(record.partidaId);
    const costUnit = recordCost(record, machine) / Math.max(Number(record.production || 0), 1);
    const status = statusByMargin(costUnit, partida?.price);
    if (record.stoppage >= 45) {
      alerts.push(`${machine?.name}: ${record.stoppage} minutos parados por ${record.reason || "motivo no registrado"}.`);
    }
    if (status.cls === "bad") {
      alerts.push(`${machine?.name}: costo por unidad en riesgo frente al precio contratado de ${money(partida?.price)}.`);
    }
  });

  document.getElementById("alertsList").innerHTML = (alerts.length ? alerts : ["Sin alertas críticas registradas."]).map((text) => `
    <div class="alert-item">
      <strong>Alerta</strong>
      <span>${text}</span>
    </div>
  `).join("");
}

function renderRecordsPage() {
  const form = document.getElementById("dailyForm");
  if (!form) return;

  const user = getUser();
  const canEdit = ["admin", "supervisor"].includes(user?.role);
  document.getElementById("permissionTag").textContent = canEdit ? "Puede registrar" : "Solo lectura";

  const machineSelect = document.getElementById("maquina");
  const partidaSelect = document.getElementById("partida");
  const machines = getData(STORAGE_KEYS.machines);
  const partidas = getData(STORAGE_KEYS.partidas);

  machineSelect.innerHTML = machines.map((m) => `<option value="${m.id}">${m.icon} ${m.name}</option>`).join("");
  partidaSelect.innerHTML = partidas.map((p) => `<option value="${p.id}">${p.name} (${p.unit})</option>`).join("");
  document.getElementById("fecha").valueAsDate = new Date();

  if (!canEdit) {
    form.querySelectorAll("input, select, textarea, button").forEach((el) => el.disabled = true);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canEdit) return;

    const newRecord = {
      date: document.getElementById("fecha").value,
      machineId: document.getElementById("maquina").value,
      partidaId: document.getElementById("partida").value,
      frente: document.getElementById("frente").value,
      start: document.getElementById("inicio").value,
      end: document.getElementById("fin").value,
      lunch: Number(document.getElementById("almuerzo").value || 0),
      stoppage: Number(document.getElementById("paradas").value || 0),
      reason: document.getElementById("motivo").value,
      production: Number(document.getElementById("produccion").value || 0),
      notes: document.getElementById("observaciones").value
    };

    const records = getData(STORAGE_KEYS.records);
    records.unshift(newRecord);
    setData(STORAGE_KEYS.records, records);
    form.reset();
    document.getElementById("fecha").valueAsDate = new Date();
    renderRecordsTable();
  });

  renderRecordsTable();
}

function renderRecordsTable() {
  const table = document.getElementById("recordsTable");
  if (!table) return;

  const records = getData(STORAGE_KEYS.records);
  table.innerHTML = records.map((record) => {
    const machine = findMachine(record.machineId);
    const partida = findPartida(record.partidaId);
    return `
      <tr>
        <td>${record.date}</td>
        <td>${machine?.icon || ""} ${machine?.name || record.machineId}</td>
        <td>${partida?.name || record.partidaId}</td>
        <td>${number(effectiveHours(record))}h</td>
        <td>${number(record.production)} ${partida?.unit || ""}</td>
        <td>${money(recordCost(record, machine))}</td>
        <td>${record.stoppage || 0} min ${record.reason ? "· " + record.reason : ""}</td>
      </tr>
    `;
  }).join("");
}

function renderFleet() {
  const fleetGrid = document.getElementById("fleetGrid");
  if (!fleetGrid) return;

  const machines = getData(STORAGE_KEYS.machines);
  fleetGrid.innerHTML = machines.map((machine) => `
    <article class="fleet-card">
      <div class="machine-icon">${machine.icon}</div>
      <h3>${machine.name}</h3>
      <p><strong>Tipo:</strong> ${machine.type}</p>
      <p><strong>Operador:</strong> ${machine.operator}</p>
      <p><strong>Proveedor:</strong> ${machine.supplier}</p>
      <p><strong>Tarifa:</strong> ${money(machine.rate)} / hora</p>
      <p><span class="status ok">${machine.status}</span></p>
    </article>
  `).join("");
}

function renderReports() {
  const table = document.getElementById("partidasReportTable");
  if (!table) return;

  const records = getData(STORAGE_KEYS.records);
  const partidas = getData(STORAGE_KEYS.partidas);

  const totalIncome = records.reduce((sum, r) => sum + recordIncome(r, findPartida(r.partidaId)), 0);
  const totalCost = records.reduce((sum, r) => sum + recordCost(r, findMachine(r.machineId)), 0);
  const stoppageHours = records.reduce((sum, r) => sum + Number(r.stoppage || 0), 0) / 60;
  const margin = totalIncome - totalCost;

  document.getElementById("repIngresos").textContent = money(totalIncome);
  document.getElementById("repCostos").textContent = money(totalCost);
  document.getElementById("repMargen").textContent = money(margin);
  document.getElementById("repMargenPct").textContent = `${number((margin / Math.max(totalIncome, 1)) * 100)}% de margen`;
  document.getElementById("repMuertas").textContent = `${number(stoppageHours)}h`;

  table.innerHTML = partidas.map((partida) => {
    const executed = records.filter((r) => r.partidaId === partida.id).reduce((sum, r) => sum + Number(r.production || 0), 0);
    const pct = (executed / partida.total) * 100;
    const income = executed * partida.price;
    return `
      <tr>
        <td>${partida.name}</td>
        <td>${partida.unit}</td>
        <td>${number(partida.total)} ${partida.unit}</td>
        <td>${number(executed)} ${partida.unit}</td>
        <td>${number(pct)}%</td>
        <td>${money(income)}</td>
      </tr>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  initData();
  requireAuth();
  fillUserUI();
  logoutHandlers();
  renderLogin();
  renderDashboard();
  renderRecordsPage();
  renderFleet();
  renderReports();
});
