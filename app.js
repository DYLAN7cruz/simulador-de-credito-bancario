// Inputs
const loanAmountInput = document.getElementById("loanAmount");
const annualRateInput = document.getElementById("annualRate");
const yearsInput = document.getElementById("years");
const paymentsPerYearInput = document.getElementById("paymentsPerYear");

const btnCalculate = document.getElementById("btnCalculate");
const btnClear = document.getElementById("btnClear");

// Result containers
const resultBox = document.getElementById("resultBox");
const resultTitle = document.getElementById("resultTitle");
const resultDetails = document.getElementById("resultDetails");

const resultsSection = document.getElementById("resultsSection");
const summaryDetails = document.getElementById("summaryDetails");
const tableBody = document.getElementById("tableBody");

// --- Utilidades ---

function getTableType() {
  const radios = document.querySelectorAll('input[name="tableType"]');
  for (const radio of radios) {
    if (radio.checked) return radio.value; // "francesa" o "alemana"
  }
  return "francesa";
}

function isValidNumber(value) {
  return typeof value === "number" && !isNaN(value) && value > 0;
}

function formatMoney(value) {
  return value.toFixed(2);
}

function showMessage(isSuccess, title, html) {
  resultBox.style.display = "block";
  resultBox.classList.remove("success", "error");
  resultBox.classList.add(isSuccess ? "success" : "error");
  resultTitle.innerHTML = title;
  resultDetails.innerHTML = html;
}

// Limpia todo
function clearAll() {
  loanAmountInput.value = "";
  annualRateInput.value = "";
  yearsInput.value = "";
  paymentsPerYearInput.value = "";
  resultBox.style.display = "none";
  resultsSection.style.display = "none";
  tableBody.innerHTML = "";
  summaryDetails.innerHTML = "";
}

// --- Cálculo tabla francesa (cuota constante) ---
function calcularTablaFrancesa(C, iDecimal, nYears, m) {
  const N = Math.round(nYears * m); // número total de pagos
  const r = iDecimal / m; // tasa por período

  const rows = [];
  let cuota;

  if (r === 0) {
    cuota = C / N;
  } else {
    const factor = Math.pow(1 + r, N);
    cuota = C * (r * factor) / (factor - 1);
  }

  let saldo = C;
  let totalIntereses = 0;
  let totalPagado = 0;

  for (let k = 1; k <= N; k++) {
    const interes = saldo * r;
    const capital = cuota - interes;
    saldo = saldo - capital;

    // corregir último saldo por redondeos
    if (k === N && Math.abs(saldo) < 0.01) saldo = 0;

    totalIntereses += interes;
    totalPagado += cuota;

    rows.push({
      periodo: k,
      cuota,
      capital,
      interes,
      saldo: Math.max(saldo, 0)
    });
  }

  return { rows, totalIntereses, totalPagado, cuotaConstante: cuota };
}

// --- Cálculo tabla alemana (capital constante, cuota decreciente) ---
function calcularTablaAlemana(C, iDecimal, nYears, m) {
  const N = Math.round(nYears * m);
  const r = iDecimal / m;
  const capitalConstante = C / N;

  const rows = [];
  let saldo = C;
  let totalIntereses = 0;
  let totalPagado = 0;

  for (let k = 1; k <= N; k++) {
    const interes = saldo * r;
    const cuota = capitalConstante + interes;
    saldo = saldo - capitalConstante;

    if (k === N && Math.abs(saldo) < 0.01) saldo = 0;

    totalIntereses += interes;
    totalPagado += cuota;

    rows.push({
      periodo: k,
      cuota,
      capital: capitalConstante,
      interes,
      saldo: Math.max(saldo, 0)
    });
  }

  return { rows, totalIntereses, totalPagado };
}

// --- Generar simulación ---
function calcularSimulacion() {
  const C = parseFloat(loanAmountInput.value);
  const iPercent = parseFloat(annualRateInput.value);
  const nYears = parseFloat(yearsInput.value);
  const m = parseFloat(paymentsPerYearInput.value);
  const tableType = getTableType();

  const errors = [];

  if (!isValidNumber(C)) errors.push("El monto del crédito C debe ser un número positivo.");
  if (!isValidNumber(iPercent)) errors.push("La tasa de interés anual i debe ser un número positivo.");
  if (!isValidNumber(nYears)) errors.push("El tiempo en años n debe ser un número positivo.");
  if (!isValidNumber(m)) errors.push("Los pagos por año m deben ser un número positivo (1, 4, 12, etc.).");

  if (errors.length > 0) {
    showMessage(false, "Datos incompletos o inválidos", errors.join("<br>"));
    resultsSection.style.display = "none";
    return;
  }

  const iDecimal = iPercent / 100;
  const N = Math.round(nYears * m);

  let resultado;
  if (tableType === "francesa") {
    resultado = calcularTablaFrancesa(C, iDecimal, nYears, m);
  } else {
    resultado = calcularTablaAlemana(C, iDecimal, nYears, m);
  }

  const { rows, totalIntereses, totalPagado } = resultado;

  // Resumen
  const tipoLabel = tableType === "francesa" ? "Tabla Francesa (cuota constante)" : "Tabla Alemana (capital constante)";
  summaryDetails.innerHTML = `
    Tipo de tabla: <strong>${tipoLabel}</strong><br>
    Monto del crédito C: <strong>${formatMoney(C)}</strong><br>
    Tasa anual i: <strong>${iPercent.toFixed(2)} %</strong><br>
    Tiempo total: <strong>${nYears} años</strong> &nbsp;|&nbsp;
    Pagos por año: <strong>${m}</strong> &nbsp;|&nbsp;
    N&deg; de pagos: <strong>${N}</strong><br>
    Total pagado: <strong>${formatMoney(totalPagado)}</strong><br>
    Total intereses: <strong>${formatMoney(totalIntereses)}</strong>
  `;

  // Tabla
  tableBody.innerHTML = "";
  rows.forEach((row) => {
    const tr = document.createElement("tr");

    const tdPeriodo = document.createElement("td");
    tdPeriodo.textContent = row.periodo;

    const tdCuota = document.createElement("td");
    tdCuota.textContent = formatMoney(row.cuota);

    const tdCapital = document.createElement("td");
    tdCapital.textContent = formatMoney(row.capital);

    const tdInteres = document.createElement("td");
    tdInteres.textContent = formatMoney(row.interes);

    const tdSaldo = document.createElement("td");
    tdSaldo.textContent = formatMoney(row.saldo);

    tr.appendChild(tdPeriodo);
    tr.appendChild(tdCuota);
    tr.appendChild(tdCapital);
    tr.appendChild(tdInteres);
    tr.appendChild(tdSaldo);

    tableBody.appendChild(tr);
  });

  showMessage(true, "Cálculo realizado correctamente ✅",
    "Los datos son válidos y se generó la tabla de amortización.");
  resultsSection.style.display = "block";
}

// Eventos
btnCalculate.addEventListener("click", (e) => {
  e.preventDefault();
  calcularSimulacion();
});

btnClear.addEventListener("click", clearAll);
