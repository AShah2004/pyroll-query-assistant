
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const tab = document.getElementById('tab-' + tabName);
  if (tab) tab.classList.add('active');
  const navItem = document.querySelector(`[data-tab="${tabName}"]`);
  if (navItem) navItem.classList.add('active');

  // Refresh content when switching
  if (tabName === 'dashboard') renderDashboard();
  if (tabName === 'employees') renderEmployeeTable();
  if (tabName === 'payslip')   populatePayslipSelect();
  if (tabName === 'reports')   renderReports();
}

// ── Dashboard ─────────────────────────────────────────
function renderDashboard() {
  const active = employees.filter(e => e.status === 'Active');
  const summary = active.map(emp => ({ emp, calc: calcPayroll(emp) }));

  const totalGross = summary.reduce((s, x) => s + x.calc.gross, 0);
  const totalDeductions = summary.reduce((s, x) => s + x.calc.totalDeductions, 0);
  const totalNet = summary.reduce((s, x) => s + x.calc.netPay, 0);

  document.getElementById('statEmpCount').textContent = active.length;
  document.getElementById('statGross').textContent = inr(totalGross);
  document.getElementById('statDeductions').textContent = inr(totalDeductions);
  document.getElementById('statNet').textContent = inr(totalNet);

  // Department bars
  const depts = getDeptSummary();
  const maxGross = Math.max(...Object.values(depts).map(d => d.gross));
  const deptBarsEl = document.getElementById('deptBars');
  deptBarsEl.innerHTML = Object.entries(depts).map(([name, data]) => `
    <div class="dept-bar-row">
      <span class="dept-bar-label">${name}</span>
      <div class="dept-bar-track">
        <div class="dept-bar-fill" style="width:${Math.round(data.gross / maxGross * 100)}%"></div>
      </div>
      <span class="dept-bar-val">${inr(data.gross)}</span>
    </div>
  `).join('');

  // Top earners
  const sorted = [...summary].sort((a, b) => b.calc.gross - a.calc.gross).slice(0, 5);
  const col = getDeptColor;
  document.getElementById('topEarners').innerHTML = sorted.map((x, i) => {
    const c = col(x.emp.dept);
    return `
    <div class="earner-row">
      <span class="earner-rank">${i + 1}</span>
      <div class="earner-avatar" style="background:${c.bg};color:${c.color}">${getInitials(x.emp.name)}</div>
      <div class="earner-info">
        <div class="earner-name">${x.emp.name}</div>
        <div class="earner-role">${x.emp.role}</div>
      </div>
      <span class="earner-sal">${inr(x.calc.gross)}</span>
    </div>`;
  }).join('');

  // Recent payroll table
  const dashTable = document.getElementById('dashTable');
  dashTable.innerHTML = `
    <thead><tr>
      <th>Employee</th><th>Dept</th><th>Gross</th><th>Deductions</th><th>Net Pay</th><th>Status</th>
    </tr></thead>
    <tbody>
      ${summary.map(x => {
        const c = getDeptColor(x.emp.dept);
        return `<tr>
          <td><div class="emp-cell">
            <div class="emp-avatar" style="background:${c.bg};color:${c.color}">${getInitials(x.emp.name)}</div>
            <div><div class="emp-name">${x.emp.name}</div><div class="emp-id">${x.emp.id}</div></div>
          </div></td>
          <td>${x.emp.dept}</td>
          <td class="mono">${inr(x.calc.gross)}</td>
          <td class="mono">${inr(x.calc.totalDeductions)}</td>
          <td class="mono" style="color:var(--success);font-weight:600">${inr(x.calc.netPay)}</td>
          <td><span class="status-badge ${x.emp.status.toLowerCase()}">${x.emp.status}</span></td>
        </tr>`;
      }).join('')}
    </tbody>`;
}

// ── Employee Table ────────────────────────────────────
let filteredEmps = [...employees];

function renderEmployeeTable(data = null) {
  const rows = data || employees;
  const tbody = document.getElementById('empTableBody');
  if (!tbody) return;
  tbody.innerHTML = rows.length === 0 ? `<tr><td colspan="7"><div class="empty-state">No employees found</div></td></tr>` :
    rows.map(emp => {
      const c = getDeptColor(emp.dept);
      const calc = calcPayroll(emp);
      return `<tr>
        <td><div class="emp-cell">
          <div class="emp-avatar" style="background:${c.bg};color:${c.color}">${getInitials(emp.name)}</div>
          <div><div class="emp-name">${emp.name}</div><div class="emp-id">${emp.id}</div></div>
        </div></td>
        <td>${emp.dept}</td>
        <td>${emp.role}</td>
        <td class="mono">${inr(emp.basic)}</td>
        <td class="mono">${inr(emp.hra)}</td>
        <td><span class="status-badge ${emp.status.toLowerCase()}">${emp.status}</span></td>
        <td>
          <button class="action-btn" onclick="editEmployee('${emp.id}')">Edit</button>
          <button class="action-btn" onclick="viewPayslipFor('${emp.id}')">Payslip</button>
          <button class="action-btn danger" onclick="deleteEmployee('${emp.id}')">Delete</button>
        </td>
      </tr>`;
    }).join('');
}

function filterEmployees() {
  const q     = document.getElementById('empSearch').value.toLowerCase();
  const dept  = document.getElementById('deptFilter').value;
  const result = employees.filter(emp => {
    const matchQ    = !q    || emp.name.toLowerCase().includes(q) || emp.id.toLowerCase().includes(q) || emp.role.toLowerCase().includes(q);
    const matchDept = !dept || emp.dept === dept;
    return matchQ && matchDept;
  });
  renderEmployeeTable(result);
}

// ── Employee Modal ────────────────────────────────────
function openAddEmployee() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add Employee';
  ['empName','empId','empRole','empBasic','empHRA','empSA','empPAN'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('empDept').value = 'Engineering';
  document.getElementById('empPF').value = 'yes';
  document.getElementById('empStatus').value = 'Active';
  openModal('empModal');
}

function editEmployee(empId) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  editingId = empId;
  document.getElementById('modalTitle').textContent = 'Edit Employee';
  document.getElementById('empName').value   = emp.name;
  document.getElementById('empId').value     = emp.id;
  document.getElementById('empDept').value   = emp.dept;
  document.getElementById('empRole').value   = emp.role;
  document.getElementById('empBasic').value  = emp.basic;
  document.getElementById('empHRA').value    = emp.hra;
  document.getElementById('empSA').value     = emp.sa || 0;
  document.getElementById('empPF').value     = emp.pf;
  document.getElementById('empStatus').value = emp.status;
  document.getElementById('empPAN').value    = emp.pan || '';
  openModal('empModal');
}

function saveEmployee() {
  const data = {
    id:     document.getElementById('empId').value.trim(),
    name:   document.getElementById('empName').value.trim(),
    dept:   document.getElementById('empDept').value,
    role:   document.getElementById('empRole').value.trim(),
    basic:  parseFloat(document.getElementById('empBasic').value) || 0,
    hra:    parseFloat(document.getElementById('empHRA').value)   || 0,
    sa:     parseFloat(document.getElementById('empSA').value)    || 0,
    pf:     document.getElementById('empPF').value,
    status: document.getElementById('empStatus').value,
    pan:    document.getElementById('empPAN').value.trim(),
  };

  if (!data.name || !data.id) return alert('Name and Employee ID are required.');

  if (editingId) {
    const idx = employees.findIndex(e => e.id === editingId);
    if (idx !== -1) employees[idx] = data;
  } else {
    if (employees.find(e => e.id === data.id)) return alert('Employee ID already exists.');
    employees.push(data);
  }

  closeModal('empModal');
  renderEmployeeTable();
  renderDashboard();
}

function deleteEmployee(empId) {
  if (!confirm('Delete this employee?')) return;
  employees = employees.filter(e => e.id !== empId);
  renderEmployeeTable();
  renderDashboard();
}

// ── Payslip ───────────────────────────────────────────
function populatePayslipSelect() {
  const sel = document.getElementById('psEmployee');
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = '<option value="">-- Select Employee --</option>' +
    employees.map(e => `<option value="${e.id}" ${cur === e.id ? 'selected' : ''}>${e.name} (${e.id})</option>`).join('');
}

function loadPayslipEmployee() { /* placeholder for auto-fill */ }

function viewPayslipFor(empId) {
  switchTab('payslip');
  setTimeout(() => {
    const sel = document.getElementById('psEmployee');
    if (sel) sel.value = empId;
    generatePayslip();
  }, 50);
}

function generatePayslip() {
  const empId = document.getElementById('psEmployee').value;
  if (!empId) return alert('Please select an employee.');
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;

  const month    = document.getElementById('psMonth').value;
  const year     = document.getElementById('psYear').value;
  const workDays = parseInt(document.getElementById('psWorkDays').value) || 26;
  const lopDays  = parseInt(document.getElementById('psLOP').value) || 0;
  const bonus    = parseFloat(document.getElementById('psBonus').value) || 0;

  const calc = calcPayroll(emp, { workDays, lopDays, bonus });
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthName = monthNames[parseInt(month) - 1];

  const preview = document.getElementById('payslipPreview');
  preview.innerHTML = `
  <div class="payslip-doc">
    <div class="ps-header">
      <div>
        <div class="ps-company">${COMPANY_NAME}</div>
        <div class="ps-title">Employee Payslip</div>
      </div>
      <div class="ps-period">
        <div class="ps-period-label">Pay Period</div>
        <div class="ps-period-val">${monthName} ${year}</div>
      </div>
    </div>

    <div class="ps-emp-info">
      <div class="ps-field"><span class="ps-field-label">Employee Name</span><span class="ps-field-val">${emp.name}</span></div>
      <div class="ps-field"><span class="ps-field-label">Employee ID</span><span class="ps-field-val">${emp.id}</span></div>
      <div class="ps-field"><span class="ps-field-label">Department</span><span class="ps-field-val">${emp.dept}</span></div>
      <div class="ps-field"><span class="ps-field-label">Designation</span><span class="ps-field-val">${emp.role}</span></div>
      <div class="ps-field"><span class="ps-field-label">PAN Number</span><span class="ps-field-val">${emp.pan || '—'}</span></div>
      <div class="ps-field"><span class="ps-field-label">Working Days</span><span class="ps-field-val">${calc.payableDays} / 26</span></div>
    </div>

    <div class="ps-body">
      <div class="ps-earnings">
        <div class="ps-section-title">Earnings</div>
        <div class="ps-line"><span class="ps-line-label">Basic Salary</span><span class="ps-line-val">${inr(calc.basic)}</span></div>
        <div class="ps-line"><span class="ps-line-label">House Rent Allowance</span><span class="ps-line-val">${inr(calc.hra)}</span></div>
        <div class="ps-line"><span class="ps-line-label">Special Allowance</span><span class="ps-line-val">${inr(calc.sa)}</span></div>
        ${calc.bonus > 0 ? `<div class="ps-line"><span class="ps-line-label">Bonus</span><span class="ps-line-val">${inr(calc.bonus)}</span></div>` : ''}
      </div>
      <div class="ps-deductions">
        <div class="ps-section-title">Deductions</div>
        <div class="ps-line"><span class="ps-line-label">Provident Fund (Employee)</span><span class="ps-line-val">${inr(calc.pfEmployee)}</span></div>
        <div class="ps-line"><span class="ps-line-label">ESI (Employee)</span><span class="ps-line-val">${inr(calc.esiEmployee)}</span></div>
        <div class="ps-line"><span class="ps-line-label">Professional Tax</span><span class="ps-line-val">${inr(calc.profTax)}</span></div>
        <div class="ps-line"><span class="ps-line-label">TDS (Income Tax)</span><span class="ps-line-val">${inr(calc.monthlyTDS)}</span></div>
      </div>
    </div>

    <div class="ps-total">
      <div class="ps-total-block">
        <span class="ps-total-label">Gross Salary</span>
        <span class="ps-total-val">${inr(calc.gross)}</span>
      </div>
      <div class="ps-total-block">
        <span class="ps-total-label">Net Take-Home</span>
        <span class="ps-total-val net">${inr(calc.netPay)}</span>
      </div>
    </div>

    <div style="padding:1rem 2rem;background:var(--bg);border-top:1px solid var(--border);display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem">
      <div class="ps-field"><span class="ps-field-label">PF (Employer)</span><span class="ps-field-val">${inr(calc.pfEmployer)}</span></div>
      <div class="ps-field"><span class="ps-field-label">ESI (Employer)</span><span class="ps-field-val">${inr(calc.esiEmployer)}</span></div>
      <div class="ps-field"><span class="ps-field-label">CTC (Monthly)</span><span class="ps-field-val">${inr(calc.ctcMonthly)}</span></div>
    </div>

    <div class="ps-footer">This is a computer-generated payslip and does not require a signature. | ${COMPANY_NAME}</div>

    <div class="ps-actions">
      <button class="btn-primary" onclick="printPayslip()">Print / Save PDF</button>
      <button class="btn-secondary" onclick="populatePayslipSelect()">Reset</button>
    </div>
  </div>`;
}

function printPayslip() {
  const content = document.getElementById('payslipPreview').innerHTML;
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Payslip</title>
    <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet"/>
    <link rel="stylesheet" href="styles.css"/></head><body style="padding:2rem">${content}</body></html>`);
  win.document.close();
  win.print();
}

// ── Reports ───────────────────────────────────────────
function renderReports() {
  const summary = getAllPayrollSummary();
  const active = summary.filter(x => x.emp.status === 'Active');

  const avgBasic     = active.reduce((s, x) => s + x.emp.basic, 0) / (active.length || 1);
  const totalPFEmp   = active.reduce((s, x) => s + x.calc.pfEmployer, 0);
  const totalESIEmp  = active.reduce((s, x) => s + x.calc.esiEmployer, 0);
  const compliance   = totalPFEmp + totalESIEmp;

  document.getElementById('rAvgBasic').textContent   = inr(avgBasic);
  document.getElementById('rTotalPF').textContent    = inr(totalPFEmp);
  document.getElementById('rTotalESI').textContent   = inr(totalESIEmp);
  document.getElementById('rCompliance').textContent = inr(compliance);

  // Report table
  const reportBody = document.getElementById('reportBody');
  reportBody.innerHTML = summary.map(x => `<tr>
    <td><div class="emp-cell">
      <div class="emp-avatar" style="background:${getDeptColor(x.emp.dept).bg};color:${getDeptColor(x.emp.dept).color}">${getInitials(x.emp.name)}</div>
      <div><div class="emp-name">${x.emp.name}</div><div class="emp-id">${x.emp.id}</div></div>
    </div></td>
    <td>${x.emp.dept}</td>
    <td class="mono">${inr(x.calc.gross)}</td>
    <td class="mono">${inr(x.calc.pfEmployer)}</td>
    <td class="mono">${inr(x.calc.esiEmployer)}</td>
    <td class="mono">${inr(x.calc.monthlyTDS)}</td>
    <td class="mono" style="color:var(--success);font-weight:600">${inr(x.calc.netPay)}</td>
  </tr>`).join('');

  // Salary distribution bars
  const ranges = [
    { label: '< ₹30K',  min: 0,     max: 30000  },
    { label: '₹30–50K', min: 30000, max: 50000  },
    { label: '₹50–80K', min: 50000, max: 80000  },
    { label: '₹80K+',   min: 80000, max: Infinity },
  ];
  const distData = ranges.map(r => ({
    label: r.label,
    count: active.filter(x => x.calc.gross >= r.min && x.calc.gross < r.max).length
  }));
  const maxCount = Math.max(...distData.map(d => d.count), 1);
  document.getElementById('distChart').innerHTML = distData.map(d => `
    <div class="dept-bar-row">
      <span class="dept-bar-label" style="width:70px">${d.label}</span>
      <div class="dept-bar-track">
        <div class="dept-bar-fill" style="width:${Math.round(d.count/maxCount*100)}%;background:var(--accent3)"></div>
      </div>
      <span class="dept-bar-val">${d.count} emp</span>
    </div>
  `).join('');

  // Deduction breakdown
  const totalPFEe  = active.reduce((s, x) => s + x.calc.pfEmployee, 0);
  const totalESIEe = active.reduce((s, x) => s + x.calc.esiEmployee, 0);
  const totalTDS   = active.reduce((s, x) => s + x.calc.monthlyTDS, 0);
  const totalPT    = active.reduce((s, x) => s + x.calc.profTax, 0);
  const deductTotal= totalPFEe + totalESIEe + totalTDS + totalPT;

  const deductions = [
    { label: 'PF (Employee)', val: totalPFEe,  color: '#e94560' },
    { label: 'ESI (Employee)',val: totalESIEe, color: '#0f3460' },
    { label: 'TDS',           val: totalTDS,   color: '#1a7a4a' },
    { label: 'Prof. Tax',     val: totalPT,    color: '#b07d00' },
  ];

  document.getElementById('deductionChart').innerHTML = deductions.map(d => `
    <div class="dept-bar-row">
      <span class="dept-bar-label" style="width:100px">${d.label}</span>
      <div class="dept-bar-track">
        <div class="dept-bar-fill" style="width:${deductTotal > 0 ? Math.round(d.val/deductTotal*100) : 0}%;background:${d.color}"></div>
      </div>
      <span class="dept-bar-val">${inr(d.val)}</span>
    </div>
  `).join('');
}

// ── CSV Export ────────────────────────────────────────
function downloadReport() {
  const summary = getAllPayrollSummary();
  const headers = ['ID','Name','Dept','Role','Gross','PF Emp','PF Employer','ESI Emp','ESI Employer','Prof Tax','TDS','Net Pay','CTC Monthly'];
  const rows = summary.map(x => [
    x.emp.id, x.emp.name, x.emp.dept, x.emp.role,
    x.calc.gross, x.calc.pfEmployee, x.calc.pfEmployer,
    x.calc.esiEmployee, x.calc.esiEmployer,
    x.calc.profTax, x.calc.monthlyTDS, x.calc.netPay, x.calc.ctcMonthly
  ].join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'payroll_report.csv'; a.click();
  URL.revokeObjectURL(url);
}

// ── Modal helpers ─────────────────────────────────────
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});
