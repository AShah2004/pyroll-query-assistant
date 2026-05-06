# PayrollIQ — Payroll Query Assistant

A full-featured Indian payroll management web app with an AI assistant powered by Claude.

## Features

- **Dashboard** — Live payroll stats, department breakdown, top earners
- **Employee Management** — Add, edit, delete employees with full salary structure
- **Payslip Generator** — Auto-calculates PF, ESI, TDS, Prof. Tax and generates printable payslips
- **AI Assistant** — Ask anything about payroll, taxes, PF, ESI, HRA exemption, etc.
- **Reports** — Payroll summary, salary distribution, deduction breakdown, CSV export

## Indian Payroll Rules Implemented

| Component | Rule |
|-----------|------|
| PF (Employee) | 12% of Basic Salary |
| PF (Employer) | 12% of Basic Salary |
| ESI (Employee) | 0.75% of Gross (if gross ≤ ₹21,000) |
| ESI (Employer) | 3.25% of Gross (if gross ≤ ₹21,000) |
| Professional Tax | Maharashtra slab (up to ₹200/month) |
| TDS | New Tax Regime, FY2024-25, with 87A rebate |
| HRA Exemption | Min(HRA received, 50% Basic, Rent - 10% Basic) |
| Standard Deduction | ₹50,000 per annum |

## Setup & Usage

### Option 1: Open Directly (No Server Needed)
Just open `index.html` in any modern browser. The app works fully offline for payroll features.

### Option 2: Serve Locally (for API features)
```bash
# Using Python
python -m http.server 3000

# Using Node.js npx
npx serve .

# Using PHP
php -S localhost:3000
```

Then visit: `http://localhost:3000`

### Enabling AI Assistant
The AI Assistant requires an Anthropic API key. The app makes requests to `https://api.anthropic.com/v1/messages`.

To add your API key:
1. Open `assistant.js`
2. In the `sendMessage()` function, add your key to the headers:
```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': 'YOUR_API_KEY_HERE',
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true'
}
```

> ⚠️ For production: Never expose API keys in frontend code. Use a backend proxy server.

## File Structure

```
payroll-assistant/
├── index.html      # Main HTML shell & tab layouts
├── styles.css      # Full design system (dark sidebar, clean cards)
├── data.js         # Employee data & utility functions
├── payroll.js      # Payroll calculation engine (PF, ESI, TDS, HRA)
├── ui.js           # UI rendering: dashboard, tables, payslip, reports
├── assistant.js    # AI chat with Anthropic Claude API
├── app.js          # App init, navigation, keyboard shortcuts
└── README.md       # This file
```

## Tech Stack

- **Pure HTML/CSS/JS** — No frameworks, no build tools
- **Google Fonts** — Syne (display), DM Sans (body), DM Mono (numbers)
- **Anthropic Claude API** — claude-sonnet-4-20250514 model
- **Zero dependencies** — Works offline (except AI feature)

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl + K` | Open AI Assistant & focus input |
| `Enter` | Send chat message |
| `Shift + Enter` | New line in chat |

## Customization

### Change Company Name
Edit `data.js`:
```js
const COMPANY_NAME = "Your Company Pvt. Ltd.";
```

### Change Tax Rules
Edit `payroll.js` — all calculation logic is in `calcPayroll()` and `calcNewRegimeTax()`.

### Add More Departments
Edit the `<select>` options in `index.html` and the `deptColors` object in `data.js`.
