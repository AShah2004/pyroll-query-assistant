// ============================
// data.js — Employee & App Data
// ============================

const COMPANY_NAME = "TechCorp India Pvt. Ltd.";

// Initial employee dataset
let employees = [
  {
    id: "EMP001", name: "Arjun Mehta", dept: "Engineering", role: "Senior Developer",
    basic: 80000, hra: 32000, sa: 15000, pf: "yes", status: "Active", pan: "ABCPM1234D"
  },
  {
    id: "EMP002", name: "Priya Sharma", dept: "HR", role: "HR Manager",
    basic: 65000, hra: 26000, sa: 12000, pf: "yes", status: "Active", pan: "BCDPS5678E"
  },
  {
    id: "EMP003", name: "Rahul Gupta", dept: "Finance", role: "Finance Analyst",
    basic: 70000, hra: 28000, sa: 10000, pf: "yes", status: "Active", pan: "CDERГ9012F"
  },
  {
    id: "EMP004", name: "Sneha Patel", dept: "Sales", role: "Sales Executive",
    basic: 45000, hra: 18000, sa: 8000, pf: "yes", status: "Active", pan: "DEFSP3456G"
  },
  {
    id: "EMP005", name: "Vikram Singh", dept: "Engineering", role: "DevOps Engineer",
    basic: 90000, hra: 36000, sa: 18000, pf: "yes", status: "Active", pan: "EFGVS7890H"
  },
  {
    id: "EMP006", name: "Ananya Rao", dept: "Marketing", role: "Marketing Lead",
    basic: 60000, hra: 24000, sa: 10000, pf: "no", status: "Active", pan: "FGHAR1234I"
  },
  {
    id: "EMP007", name: "Kiran Joshi", dept: "Engineering", role: "QA Engineer",
    basic: 55000, hra: 22000, sa: 9000, pf: "yes", status: "Active", pan: "GHIKJ5678J"
  },
  {
    id: "EMP008", name: "Deepak Kumar", dept: "Finance", role: "Accountant",
    basic: 40000, hra: 16000, sa: 7000, pf: "yes", status: "Inactive", pan: "HIJDK9012K"
  }
];

let editingId = null;

// Generate initials from name
function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
}

// Avatar colors by department
const deptColors = {
  Engineering: { bg: '#e8f4fd', color: '#1a6fa0' },
  HR:          { bg: '#fce8f4', color: '#a01a6f' },
  Finance:     { bg: '#e8fce8', color: '#1a6f1a' },
  Sales:       { bg: '#fdf5e8', color: '#a06f1a' },
  Marketing:   { bg: '#f0e8fd', color: '#6f1aa0' },
};

function getDeptColor(dept) {
  return deptColors[dept] || { bg: '#f0f0f0', color: '#555' };
}

// Format number as INR
function inr(num) {
  if (!num && num !== 0) return '—';
  return '₹' + Math.round(num).toLocaleString('en-IN');
}
