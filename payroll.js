// ============================
// payroll.js — Payroll Calculations
// Indian payroll rules: PF, ESI, TDS, HRA exemption
// ============================

/**
 * Calculate payroll for a single employee
 * @param {Object} emp - employee record
 * @param {Object} opts - { workDays, lopDays, bonus }
 * @returns {Object} full payroll breakdown
 */
function calcPayroll(emp, opts = {}) {
  const workDays = opts.workDays ?? 26;
  const lopDays  = opts.lopDays  ?? 0;
  const bonus    = opts.bonus    ?? 0;

  const payableDays = Math.max(0, workDays - lopDays);
  const lopFactor   = payableDays / 26;

  // ── Earnings ──────────────────────────────────────────
  const basic = Math.round(emp.basic * lopFactor);
  const hra   = Math.round(emp.hra   * lopFactor);
  const sa    = Math.round((emp.sa || 0) * lopFactor);
  const gross = basic + hra + sa + bonus;

  // ── PF (Provident Fund) ───────────────────────────────
  // Employee: 12% of basic (capped at ₹1800 if basic > ₹15000 — simplified: full 12%)
  // Employer: 12% of basic
  let pfEmployee = 0;
  let pfEmployer = 0;
  if (emp.pf === 'yes') {
    pfEmployee = Math.round(basic * 0.12);
    pfEmployer = Math.round(basic * 0.12);
  }

  // ── ESI (Employee State Insurance) ────────────────────
  // Applicable if gross ≤ ₹21,000/month
  // Employee: 0.75%  |  Employer: 3.25%
  let esiEmployee = 0;
  let esiEmployer = 0;
  if (gross <= 21000) {
    esiEmployee = Math.round(gross * 0.0075);
    esiEmployer = Math.round(gross * 0.0325);
  }

  // ── Professional Tax ──────────────────────────────────
  // Simplified slab (varies by state; using Maharashtra slab as default)
  let profTax = 0;
  if (gross > 15000)      profTax = 200;
  else if (gross > 10000) profTax = 150;
  else if (gross > 7500)  profTax = 75;

  // ── HRA Exemption (for TDS calculation) ───────────────
  // Minimum of:
  //   (a) Actual HRA received
  //   (b) 50% of basic (metro city) or 40% (non-metro)
  //   (c) Actual rent paid − 10% of basic (assume rent = HRA for simplicity)
  const hraExemption = Math.min(hra, basic * 0.5);

  // ── Taxable Income (Annualised) ───────────────────────
  const annualGross       = gross * 12;
  const annualHraExempt   = hraExemption * 12;
  const annualPF          = pfEmployee * 12;
  const standardDeduction = 50000;  // FY2024-25
  const taxableIncome     = Math.max(0, annualGross - annualHraExempt - annualPF - standardDeduction);

  // ── TDS (New Tax Regime, FY2024-25) ───────────────────
  const annualTax = calcNewRegimeTax(taxableIncome);
  const monthlyTDS = Math.round(annualTax / 12);

  // ── Totals ────────────────────────────────────────────
  const totalDeductions = pfEmployee + esiEmployee + profTax + monthlyTDS;
  const netPay = gross - totalDeductions;

  // ── CTC ───────────────────────────────────────────────
  const ctcMonthly = gross + pfEmployer + esiEmployer;

  return {
    // Earnings
    basic, hra, sa, bonus, gross,
    // Deductions
    pfEmployee, pfEmployer,
    esiEmployee, esiEmployer,
    profTax,
    monthlyTDS,
    totalDeductions,
    // Net
    netPay,
    // CTC
    ctcMonthly,
    ctcAnnual: ctcMonthly * 12,
    // Meta
    payableDays, lopDays, workDays,
    hraExemption,
    taxableIncome
  };
}

/**
 * New Tax Regime slabs (FY2024-25 / Budget 2024)
 * Rebate u/s 87A: if taxable income ≤ ₹7L, tax = 0
 */
function calcNewRegimeTax(income) {
  if (income <= 300000) return 0;

  let tax = 0;
  const slabs = [
    [300001, 700000,  0.05],
    [700001, 1000000, 0.10],
    [1000001,1200000, 0.15],
    [1200001,1500000, 0.20],
    [1500001, Infinity,0.30],
  ];

  for (const [lo, hi, rate] of slabs) {
    if (income < lo) break;
    tax += (Math.min(income, hi) - lo + 1) * rate;
  }

  // Rebate u/s 87A — if income ≤ 7L, tax is nil
  if (income <= 700000) tax = 0;

  // 4% Health & Education Cess
  tax = Math.round(tax * 1.04);
  return tax;
}

/**
 * Get payroll summary for all employees
 */
function getAllPayrollSummary() {
  return employees.map(emp => ({
    emp,
    calc: calcPayroll(emp)
  }));
}

/**
 * Get department-wise totals
 */
function getDeptSummary() {
  const depts = {};
  employees.filter(e => e.status === 'Active').forEach(emp => {
    const c = calcPayroll(emp);
    if (!depts[emp.dept]) depts[emp.dept] = { gross: 0, net: 0, count: 0 };
    depts[emp.dept].gross += c.gross;
    depts[emp.dept].net   += c.netPay;
    depts[emp.dept].count++;
  });
  return depts;
}
