<div align="center">

# 💸 ExpenseMate

### Intelligent Shared Expense Management Platform

*Split smarter. Settle faster. See everything.*

![Status](https://img.shields.io/badge/status-hackathon--ready-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Build](https://img.shields.io/badge/build-passing-success)
![Made with](https://img.shields.io/badge/made%20with-❤️%20%26%20☕-orange)

[Overview](#-executive-summary) •
[Problem](#-problem-statement) •
[Features](#-unique-features) •
[Architecture](#-system-architecture) •
[Algorithms](#-core-algorithms) •
[Database](#-database-design) •
[Setup](#-getting-started) •
[Demo](#-judge-demo-walkthrough) •
[Roadmap](#-future-scope) •
[FAQ](#-anticipated-judge--hr-questions)

</div>

---

## 📖 Executive Summary

**ExpenseMate** is an intelligent, collaborative expense management platform built for **students, travelers, roommates, clubs, and office teams**. It goes far beyond simple expense logging — it **automates bill splitting, minimizes settlements using graph algorithms, digitizes receipts through OCR, and delivers predictive financial analytics**, transforming a chaotic, manual process into a smart, transparent, decision-support system.

Where most expense-sharing tools stop at "who owes what," ExpenseMate answers the harder question: **"what is the fewest number of payments needed to settle everyone up, and how can I avoid getting into this mess again?"**

This document is both the **software design specification** and the **project README** — intended to walk developers through the architecture and walk hackathon judges through the vision, in one place.

---

## 🎯 Problem Statement

Manual expense sharing — via chat groups, spreadsheets, or memory — consistently leads to:

- 🔁 **Duplicate or forgotten entries** — nobody remembers who already paid
- 💸 **Confusing multi-way debts** — A owes B, B owes C, C owes A
- 😤 **Disputes and awkward conversations** — "wait, didn't I already pay you back?"
- 📉 **No visibility into spending habits** — no analytics, no budgeting, no insight
- 🐌 **Zero automation** — existing tools mostly just *record*, they don't *optimize* or *predict*

> Existing solutions focus mainly on recording expenses and lack automation, predictive insight, and intelligent settlement optimization. ExpenseMate was built to close that exact gap.

---

## 🎯 Objectives

Develop a **secure, scalable, and user-friendly** platform that:

1. Manages group expenses across trips, households, and workplaces
2. Automates settlements using optimization algorithms (not just arithmetic)
3. Provides real-time dashboards and predictive analytics
4. Simplifies reimbursements with digital receipts and QR-based payments
5. Scales from a 3-person roommate group to an enterprise deployment

---

## 📊 Market Research

Millions of people split expenses every single day — trips, dinners, rent, subscriptions, office outings. Yet the dominant tools in this space are **messaging apps and spreadsheets**, which were never designed for financial bookkeeping. This creates a clear, underserved market for an **affordable, intelligent, collaborative financial management tool**, particularly among students and young professionals who are highly price-sensitive but heavy daily users of shared-expense workflows.

---

## 🥊 Competitor Analysis

| Product | Strengths | Gaps ExpenseMate Fills |
|---|---|---|
| **Splitwise** | Strong, reliable expense tracking | Limited automation and optimization |
| **Tricount** | Great for trip-based groups | Weak analytics, no predictive insight |
| **Settle Up** | Simple, lightweight expense management | Very basic — no OCR, no budgeting, no optimization |
| **ExpenseMate** | OCR receipts, minimum cash-flow settlement, predictive analytics, budget alerts, business-ready dashboards | — |

**Differentiation in one line:** *ExpenseMate combines automation, optimization, and analytics — the three things every competitor treats as an afterthought.*

---

## ✅ Functional Requirements

- User authentication & profile management
- Group creation and member invitation (link / QR based)
- Expense creation with flexible split methods
- Receipt upload with OCR-based auto-fill
- Multiple split methods: **Equal, Percentage, Exact**
- Automated settlement computation
- Reminders & notifications
- Dashboards and exportable reports

## ⚙️ Non-Functional Requirements

| Quality Attribute | Design Consideration |
|---|---|
| **Performance** | Fast API response via caching and indexed queries |
| **Scalability** | Microservice-ready, horizontally scalable services |
| **Security** | JWT auth, hashed passwords, HTTPS, RBAC |
| **Availability** | Cloud-hosted with redundancy |
| **Reliability** | Idempotent settlement operations, audit logs |
| **Usability** | Clean, minimal UI with dark mode |
| **Portability** | Web + mobile-ready REST API |
| **Maintainability** | Modular service boundaries, documented APIs |

---

## 🧩 System Modules

```
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│   User Management    │    │   Group Management   │    │  Expense Management  │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘

┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│  Settlement Engine   │    │  Analytics Dashboard │    │ Notification System  │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘

┌─────────────────────┐     ┌─────────────────────┐
│      OCR Module      │    │    Budget Module     │
└─────────────────────┘     └─────────────────────┘
```

Each module is designed to be independently testable and, in production, independently deployable — laying the groundwork for a microservices migration path as the platform scales.

---

## 🌟 Unique Features

These are the features that separate ExpenseMate from "just another Splitwise clone":

| Feature | What It Does |
|---|---|
| 🧾 **Receipt OCR** | Snap a photo of a bill → merchant, date, and amount are auto-extracted and pre-filled |
| 🔄 **Minimum Cash Flow Algorithm** | Reduces a tangled web of group debts into the *fewest possible* transactions |
| 📱 **UPI QR Settlement** | Settle a debt by scanning a dynamically generated QR code |
| 🎙️ **Voice Expense Entry** | Add an expense hands-free by speaking it |
| 🚨 **Budget Alerts** | Get notified before you blow through your monthly limit |
| 🕵️ **Duplicate Expense Detection** | Flags likely double-entries before they cause confusion |
| 💯 **Financial Health Score** | A single glanceable score summarizing spending discipline |
| 🔮 **Predictive Spending** | Forecasts next month's spend using regression on historical data |

---

## 🏗️ System Architecture

```
┌───────────┐     ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐
│  Frontend │ ──▶ │   REST API   │ ──▶ │ Authentication  │ ──▶ │ Expense Service  │
└───────────┘     └──────────────┘     └────────────────┘     └─────────────────┘
                                                                        │
                                                                        ▼
┌──────────────────┐     ┌───────────┐     ┌──────────────────┐   ┌──────────────────┐
│ Notification Svc  │ ◀── │ Analytics │ ◀── │     Database      │ ◀── │ Settlement Engine │
└──────────────────┘     └───────────┘     └──────────────────┘   ┌──────────────────┐
```

**Flow explanation:**
1. The **frontend** (web/mobile) issues authenticated requests to the **REST API**.
2. The **Authentication layer** validates identity via JWT before forwarding requests.
3. The **Expense Service** handles creation, splitting, and categorization of expenses.
4. The **Settlement Engine** consumes expense data to compute optimized payouts.
5. All state persists in the **Database**, which feeds the **Analytics** layer for dashboards and predictions.
6. The **Notification Service** closes the loop — reminders, alerts, and settlement confirmations.

This layered, service-oriented design means each box above can become its own containerized microservice without touching the others — a deliberate choice to keep the hackathon MVP monolith-simple while staying architecturally honest about how it scales.

---

## 🗄️ Database Design

**Core entities:**

`Users` · `Groups` · `Members` · `Expenses` · `ExpenseShares` · `Settlements` · `Receipts` · `Notifications` · `Budgets` · `Categories`

### Entity Relationship Summary

```
Users ──< Members >── Groups
Groups ──< Expenses
Expenses ──< ExpenseShares >── Users
Expenses ──< Receipts
Groups ──< Settlements
Users ──< Budgets
Expenses >── Categories
Users ──< Notifications
```

| Table | Purpose |
|---|---|
| **Users** | Identity, credentials, profile |
| **Groups** | Container for a shared-expense context (trip, house, office) |
| **Members** | Join table linking Users ↔ Groups with roles |
| **Expenses** | Individual spend records — amount, payer, category, date |
| **ExpenseShares** | Per-user share of a given expense (supports equal/%/exact) |
| **Settlements** | Computed optimal payments between members |
| **Receipts** | Uploaded images + OCR-extracted metadata |
| **Notifications** | Reminders, alerts, settlement confirmations |
| **Budgets** | Per-user or per-group spending limits |
| **Categories** | Expense classification (food, travel, rent, utilities...) |

---

## 🧮 Core Algorithms

### 1. Minimum Cash Flow (Settlement Optimization)

The heart of ExpenseMate. Given a group where multiple people owe each other money in a tangled web, this graph algorithm computes each member's **net balance** and then **greedily matches the largest debtor with the largest creditor**, repeating until all balances reach zero. The result: the *mathematically minimum number of transactions* required to settle the entire group — instead of everyone individually repaying everyone else.

**Example:** In a naive system, a 4-person trip could require 6 separate repayments. With Minimum Cash Flow, the same group might settle in just 2–3 transactions.

### 2. Receipt OCR Extraction

Extracts **merchant name, date, and total amount** from an uploaded receipt image, pre-filling the expense form so users rarely need to type anything manually.

### 3. Linear Regression for Predictive Spending

Uses historical monthly expense data per user/group to forecast the upcoming month's likely spend, powering the **Budget Alerts** and **Financial Health Score** features.

### 4. Rule Engine for Auto-Categorization

Applies merchant- and keyword-based rules to automatically bucket new expenses into categories (food, travel, utilities, etc.) without manual tagging.

---

## 🔐 Security

- **JWT-based authentication** for stateless, scalable session management
- **Password hashing** (bcrypt/argon2-class algorithms) — never stored in plaintext
- **HTTPS everywhere** to encrypt data in transit
- **Role-Based Access Control (RBAC)** — group admins vs. members have different permissions
- **Audit logging** for sensitive actions (settlement changes, budget edits)
- **Input validation** on every API boundary to prevent injection attacks
- **Secure API design** following OWASP best practices

---

## 🧪 Testing Strategy

| Test Type | Purpose |
|---|---|
| **Unit Testing** | Validate individual functions (e.g., split calculations, OCR parsing) |
| **Integration Testing** | Verify modules work together (e.g., Expense → Settlement Engine) |
| **System Testing** | End-to-end validation of complete user flows |
| **Performance Testing** | Ensure API responsiveness under concurrent load |
| **User Acceptance Testing** | Validate real-world usability with target user groups |

---

## 💰 Business Model

- **Freemium subscription** — core expense tracking free forever
- **Premium analytics** — predictive insights, financial health scoring, advanced reports
- **Enterprise deployment** — for companies managing reimbursements at scale
- **College licensing** — bulk/institutional pricing for student communities

---

## 🚀 Future Scope

- 🏦 **Bank account integration** for automatic transaction import
- 📩 **SMS parsing** to auto-log expenses from bank SMS alerts
- 🌐 **Multilingual interface** for wider accessibility
- 🤖 **AI assistant** for natural-language expense queries ("How much did I spend on food this month?")
- 🧾 **GST / tax reports** for business and freelance use cases
- 📈 **Investment suggestions** based on saved/surplus funds
- 📴 **Offline sync** for uninterrupted use without connectivity

---

## 📦 Complete Feature List

- ✅ Secure Authentication
- ✅ Create Multiple Groups
- ✅ Invite Members via Link/QR
- ✅ Equal / Percentage / Exact Split
- ✅ Expense Categories
- ✅ Receipt OCR
- ✅ Settlement Optimization
- ✅ Interactive Dashboard
- ✅ Budget Alerts
- ✅ Recurring Expenses
- ✅ Notifications
- ✅ PDF Reports
- ✅ Export to Excel
- ✅ UPI QR Payments
- ✅ Expense Search & Filters
- ✅ Dark Mode
- 🔜 Offline Sync *(future)*

---

## 🛠️ Suggested Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Lucide Icons, Recharts |
| Backend | FastAPI (Python) |
| OCR | Tesseract.js (Client-side) & Python OCR |
| Auth | JWT Authentication |
| Hosting | Vercel / Render |

---

## 🏁 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/GauthamHarishvar/ExpenseMate.git
cd ExpenseMate

# 2. Install dependencies
cd frontend && npm install
cd ../backend && pip install -r requirements.txt

# 3. Start Frontend & Backend
# Frontend (in /frontend directory)
npm run dev

# Backend (in /backend directory)
python -m uvicorn main:app --reload
```

---

## 🎬 Judge Demo Walkthrough

A clean, linear flow designed to showcase every core capability in under 3 minutes:

```
Landing Page (/)
  └──▶ Login / Signup (/login)
        └──▶ Dashboard Overview (/app/dashboard)
              └──▶ Create Group & Add Expenses (/app/groups, /app/expenses)
                    └──▶ OCR Receipt Scanner (/app/receipt-scanner)
                          └──▶ Minimum Cash Flow Settlement (/app/settlements)
                                └──▶ AI Assistant & Analytics (/app/ai-assistant, /app/analytics)
                                      └──▶ PDF & Excel Export
```

---

## ❓ Anticipated Judge / HR Questions

**Q: Why this over Splitwise?**
Because ExpenseMate combines automation, optimization, and analytics into one platform — where Splitwise stops at tracking, ExpenseMate actively reduces the number of payments needed and predicts future spending.

**Q: Which algorithm is used for settlements?**
The **Minimum Cash Flow** graph algorithm — it computes net balances per member and greedily settles the largest creditor/debtor pairs first, minimizing total transactions.

**Q: How scalable is this?**
The architecture is **microservice-ready** — built around independent modules (Auth, Expense, Settlement, Analytics, Notifications) communicating over REST APIs, making it straightforward to containerize and scale each service independently on cloud infrastructure.

**Q: What happens if two members dispute a settlement?**
Audit logs capture every settlement computation and edit, giving admins a transparent trail to resolve disputes.

**Q: How do you handle OCR errors?**
Extracted fields (merchant, date, amount) are pre-filled but remain **user-editable** before confirmation — OCR accelerates entry without removing human oversight.

---

## 🏆 Conclusion

ExpenseMate transforms shared expense management from a manual, error-prone chore into an **intelligent decision-support platform**. By combining OCR digitization, graph-based settlement optimization, and predictive analytics, it minimizes manual work, improves transparency, and meaningfully enhances the user experience — for a college roommate group and an enterprise reimbursement workflow alike.

---

## 📄 License

This project is released under the **MIT License** — free to use, modify, and build upon.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Feel free to check the issues page or open a pull request.

---

<div align="center">

**⭐ If ExpenseMate helped you split smarter, give this repo a star! ⭐**

</div>
