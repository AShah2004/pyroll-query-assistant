// ============================
// assistant.js — Smart Offline Assistant (No API needed!)
// ============================

let chatHistory = [];
let isLoading = false;

// Knowledge base for answering payroll questions
const PAYROLL_KNOWLEDGE = {
  // PF Related
  'pf contribution': '**Provident Fund (PF) Contribution**\n\n• Employee: **12%** of Basic + DA\n• Employer: **12%** of Basic + DA (3.67% to EPF + 8.33% to EPS + 0.5% EDLI)\n• Wage ceiling: ₹15,000 per month\n• Interest rate: ~8.15% per annum (varies yearly)\n• Section: EPF Act, 1952',
  
  'pf calculation': '**PF Calculation Example**\n\nBasic Salary: ₹25,000\n• Employee PF: ₹25,000 × 12% = ₹3,000\n• Employer PF: ₹25,000 × 12% = ₹3,000\n\nTotal monthly PF contribution: ₹6,000',
  
  'esi': '**Employee State Insurance (ESI)**\n\n• Eligibility: Gross monthly salary ≤ ₹21,000\n• Employee contribution: **0.75%** of gross\n• Employer contribution: **3.25%** of gross\n• Benefits: Medical, sickness, maternity, disability\n• Section: ESI Act, 1948',
  
  'esi calculation': '**ESI Calculation Example**\n\nGross Salary: ₹18,000\n• Employee ESI: ₹18,000 × 0.75% = ₹135\n• Employer ESI: ₹18,000 × 3.25% = ₹585\n\nTotal ESI: ₹720/month',
  
  // TDS / Income Tax
  'tds': '**TDS on Salary (Section 192)**\n\nTDS is calculated on estimated annual income:\n\n**New Tax Regime (FY 2024-25):**\n• Up to ₹3L: 0%\n• ₹3L-7L: 5%\n• ₹7L-10L: 10%\n• ₹10L-12L: 15%\n• ₹12L-15L: 20%\n• Above ₹15L: 30%\n\nPlus 4% Health & Education Cess\n\n**Rebate u/s 87A:** If income ≤ ₹7L, tax = 0',
  
  'old vs new tax regime': '**Old vs New Tax Regime Comparison**\n\n**Old Regime:** Has deductions (80C, HRA, etc.) but higher rates\n• ₹0-2.5L: 0%\n• ₹2.5L-5L: 5%\n• ₹5L-10L: 20%\n• ₹10L+: 30%\n\n**New Regime:** Lower rates but no deductions\n• Best for: Lower deductions, higher income\n• Best to calculate both and choose lower tax',
  
  'hra exemption': '**HRA Exemption (Section 10(13A))**\n\nExemption = Minimum of:\n1. Actual HRA received\n2. 50% of Basic (Metro cities) / 40% (Non-metro)\n3. Rent paid - 10% of Basic\n\n**Example:** Basic ₹50,000, HRA ₹25,000, Rent ₹20,000 in Mumbai\n• HRA received: ₹25,000\n• 50% of Basic: ₹25,000\n• Rent - 10% Basic: ₹20,000 - ₹5,000 = ₹15,000\n• Exemption: ₹15,000 (lowest)\n• Taxable HRA: ₹10,000',
  
  'standard deduction': '**Standard Deduction (Section 16(ia))**\n\n• ₹50,000 deduction for salaried employees\n• Available in both Old and New Tax Regimes\n• No proof required, automatically allowed\n• Reduced from ₹40,000 to ₹50,000 in FY 2019',
  
  '80c': '**Section 80C Deductions**\n\nMaximum deduction: ₹1,50,000 per year\n\n**Eligible Investments:**\n• PPF, EPF, VPF\n• ELSS Mutual Funds\n• Life Insurance Premiums\n• NSC, Sukanya Samriddhi\n• Tax Saver FDs (5-year lock-in)\n• Home Loan Principal Repayment\n\n**Example:** If you invest ₹1.5L in PPF, you save ₹46,800 tax (assuming 30% slab)',
  
  // Payroll Components
  'ctc': '**CTC vs Gross vs Net Salary**\n\n**CTC (Cost to Company)** = Gross + Employer Contributions (PF, ESI, Bonus, Insurance)\n\n**Gross Salary** = Basic + HRA + Allowances + Bonus\n\n**Net Salary (Take-home)** = Gross - Deductions (PF, TDS, ESI, PT)\n\n**Example:**\nCTC: ₹12,00,000\nGross: ₹10,00,000\nNet: ₹8,50,000',
  
  'gratuity': '**Gratuity (Payment of Gratuity Act)**\n\n• Eligibility: 5+ years of continuous service\n• Formula: (Last drawn salary × 15/26 × Years of service)\n• Years rounded up to nearest full year after 6 months\n• Maximum: ₹20 lakhs\n\n**Example:** Last salary ₹60,000, 8 years service\n• Gratuity = 60,000 × 15/26 × 8 = ₹2,76,923',
  
  'professional tax': '**Professional Tax**\n\nState-wise monthly slabs:\n\n**Maharashtra:**\n• Up to ₹7,500: ₹0\n• ₹7,501-10,000: ₹175\n• ₹10,001-15,000: ₹200\n• Above ₹15,000: ₹300\n\n**Karnataka:**\n• Up to ₹15,000: ₹0\n• ₹15,001-20,000: ₹150\n• Above ₹20,000: ₹200\n\n**West Bengal:**\n• Up to ₹10,000: ₹0\n• ₹10,001-15,000: ₹110\n• ₹15,001-25,000: ₹130\n• ₹25,001-40,000: ₹200\n• Above ₹40,000: ₹300\n\nMaximum allowed: ₹2,500 per year',
  
  'salary slip components': '**Salary Slip Components**\n\n**Earnings:**\n• Basic Salary (30-40% of CTC)\n• House Rent Allowance (40-50% of Basic)\n• Special Allowance (remaining)\n• Bonus / Incentives\n\n**Deductions:**\n• Provident Fund (12% of Basic)\n• TDS (Income Tax)\n• ESI (if applicable)\n• Professional Tax\n• Loan/Advance repayments\n\n**Net Pay = Total Earnings - Total Deductions**',
  
  'overtime': '**Overtime Pay**\n\n• Not mandatory under most Indian labour laws\n• Factory Act: Double the ordinary rate for overtime\n• Usually defined in employment contract\n• Common practice: 1.5x or 2x hourly rate\n\n**Calculation:**\nHourly Rate = Monthly Basic / 208 (avg hours/month)\nOT Pay = OT Hours × Hourly Rate × OT Multiplier',
  
  'leave encashment': '**Leave Encashment**\n\n**At retirement/resignation:**\n• Exempt for government employees\n• Private employees: Least of (Actual, 10 months avg salary, ₹3,00,000 per Section 10(10AA))\n\n**During employment:**\n• Fully taxable as salary income\n• No exemption available'
};

function getAnswer(question) {
  const lowerQ = question.toLowerCase();
  
  // Find matching answer
  for (const [key, answer] of Object.entries(PAYROLL_KNOWLEDGE)) {
    if (lowerQ.includes(key) || key.split(' ').some(word => lowerQ.includes(word))) {
      return answer;
    }
  }
  
  // Default response
  return `**I'm here to help with Indian payroll!** 📋

I can answer questions about:
• **PF, ESI, TDS** calculations and rules
• **HRA exemption** and tax planning
• **Salary structures** (CTC, Gross, Net)
• **Professional Tax** by state
• **Income Tax** (Old vs New Regime)
• **Gratuity, Leave Encashment**
• **Payroll compliance** and regulations

**Example questions:**
• "How is PF calculated?"
• "What's the HRA exemption formula?"
• "Explain TDS on salary"
• "What are ESI eligibility criteria?"
• "Old vs new tax regime difference"

For specific calculations, please provide:
• Basic salary amount
• City (metro/non-metro)
• Rent paid (for HRA)`;
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text || isLoading) return;

  // Clear welcome screen
  const welcomeEl = document.querySelector('.chat-welcome');
  if (welcomeEl) welcomeEl.remove();

  // Add user message
  appendMessage('user', text);
  input.value = '';
  input.style.height = 'auto';

  // Show typing
  const typingId = showTyping();
  isLoading = true;
  document.getElementById('sendBtn').disabled = true;

  // Simulate thinking
  setTimeout(() => {
    removeTyping(typingId);
    const answer = getAnswer(text);
    appendMessage('bot', answer + '\n\n---\n*💡 For specific calculations, provide salary figures and I can help compute exact amounts.*');
    isLoading = false;
    document.getElementById('sendBtn').disabled = false;
    scrollChatToBottom();
  }, 500);
}

// Keep all other helper functions unchanged from your original file
function handleChatKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function sendQuickQuery(text) {
  document.getElementById('chatInput').value = text;
  sendMessage();
}

function appendMessage(role, content) {
  const chatArea = document.getElementById('chatArea');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  const avatar = role === 'user' ? 'HR' : '◬';
  
  div.innerHTML = `
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-bubble">${formatMessage(content)}</div>
  `;
  chatArea.appendChild(div);
  scrollChatToBottom();
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:rgba(0,0,0,0.08);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:12px">$1</code>')
    .replace(/^### (.+)$/gm, '<strong>$1</strong>')
    .replace(/^## (.+)$/gm, '<strong>$1</strong>')
    .replace(/^# (.+)$/gm, '<strong>$1</strong>')
    .replace(/^[-•] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)+/gs, m => `<ul>${m}</ul>`)
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^(.+)/, '<p>$1')
    .replace(/(.+)$/, '$1</p>');
}

function showTyping() {
  const id = 'typing-' + Date.now();
  const chatArea = document.getElementById('chatArea');
  const div = document.createElement('div');
  div.className = 'chat-msg bot';
  div.id = id;
  div.innerHTML = `
    <div class="msg-avatar">◬</div>
    <div class="msg-bubble" style="padding:0.9rem 1rem">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>`;
  chatArea.appendChild(div);
  scrollChatToBottom();
  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function scrollChatToBottom() {
  const chatArea = document.getElementById('chatArea');
  setTimeout(() => { chatArea.scrollTop = chatArea.scrollHeight; }, 50);
}