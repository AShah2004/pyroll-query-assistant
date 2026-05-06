// ============================
// app.js — App Initialization & Navigation
// ============================

document.addEventListener('DOMContentLoaded', () => {

  // ── Sidebar navigation ──────────────────────────────
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });

  // ── Sidebar collapse toggle ─────────────────────────
  const sidebar = document.getElementById('sidebar');
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // ── Keyboard shortcut: Ctrl+K → focus chat ──────────
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      switchTab('assistant');
      setTimeout(() => document.getElementById('chatInput')?.focus(), 100);
    }
  });

  // ── Initial render ───────────────────────────────────
  renderDashboard();
  renderEmployeeTable();
  populatePayslipSelect();
  renderReports();

  console.log('%cPayrollIQ Loaded ✓', 'color:#e94560;font-size:16px;font-weight:bold;font-family:monospace');
  console.log('%cPress Ctrl+K to open AI Assistant', 'color:#777;font-size:12px');
});
