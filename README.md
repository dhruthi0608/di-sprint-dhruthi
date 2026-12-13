# 🥛 DairyFlow – Smart Dairy Subscription & Delivery Management

**Simplifying dairy operations through connected portals, intelligent subscription management, delivery tracking, and transparent billing.**

<p align="center">
  <strong>Built for the Digital Innovators Sprint 2026</strong>
</p>

---

**Live App:** [DairyFlow](https://screenshot-to-scene-1419.lovable.app)

**Demo Video:** [Watch on Loom](https://www.loom.com/share/609b6120ebd34585a137e43cf15f8f5a)


## 📌 Overview

DairyFlow is a web-based dairy management platform designed to digitize and streamline the daily operations of small and growing dairy businesses.

Traditional dairy operations often rely on notebooks, spreadsheets, and WhatsApp messages to manage household subscriptions, milk deliveries, subscription pauses, and monthly billing. These disconnected processes can lead to missed updates, billing inaccuracies, and unnecessary administrative effort.

DairyFlow addresses these challenges through a centralized platform connecting dairy owners, customers, and delivery staff.

## 🎯 Problem Statement

Small dairy businesses face several operational challenges:

- Manual tracking of household subscriptions and milk quantities.
- Difficulty managing temporary subscription pauses.
- Lack of centralized daily delivery records.
- Billing discrepancies caused by missed or paused deliveries.
- Limited visibility into business performance and delivery status.

## 💡 Our Solution

DairyFlow provides three interconnected portals, each designed for a specific user role.

### 1. Owner Portal
- Centralized dashboard for dairy operations.
- Household and subscription management.
- Daily delivery performance monitoring.
- Monthly billing and invoice management.
- Analytics for delivered, missed, paused, and pending deliveries.
- Subscription pause management.

### 2. Customer Portal
- View subscription details and daily milk quantity.
- Monitor running bills and monthly invoices.
- Access delivery history.
- Pause and resume subscriptions.
- View billing information transparently.

### 3. Delivery Staff Portal
- View daily household delivery lists.
- Access household details and milk quantities.
- Mark deliveries as Delivered or Missed.
- Monitor daily delivery progress.

## ✨ Key Features

| Feature | Description |
|---|---|
| Role-based portals | Separate interfaces for owners, customers, and delivery staff |
| Subscription management | Manage household subscriptions and milk quantities |
| Pause and resume | Handle temporary subscription interruptions |
| Delivery tracking | Record delivered, missed, paused, and pending deliveries |
| Automated billing | Calculate bills using eligible delivery records |
| Invoice management | View household billing details |
| Analytics dashboard | Visualize delivery performance and business metrics |

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive UI styling |
| Supabase | Backend database and data services |
| TanStack React Router | Application routing |
| Lucide React | Interface icons |
| Lovable | AI-assisted development environment |

## 🏗️ Application Architecture

```text
                  DairyFlow
                      |
          +-----------+-----------+
          |           |           |
       Owner       Customer    Delivery
       Portal       Portal      Portal
          |           |           |
          +-----------+-----------+
                      |
                React + TypeScript
                      |
                Supabase Backend
                      |
          +-----------+-----------+
          |           |           |
      Households  Subscriptions  Deliveries
                      |
                    Pauses
```

## Client Value and Expected Impact

DairyFlow aims to reduce the time and manual effort involved in managing dairy subscriptions, delivery records, and monthly billing.

### Before vs. After DairyFlow

| Metric | Before DairyFlow | After DairyFlow |
|---|---:|---:|
| Monthly billing time | 16 hours | 30 minutes (target) |
| Monthly time saved | — | 15.5 hours |
| Billing time reduction | — | 96.9% |
| Monthly billing disputes | 12 | 3 or fewer (target) |

### How the Savings Are Calculated

**1. Reduction in billing time**

- Existing manual billing time: 2 working days × 8 hours = 16 hours/month
- Expected billing review time with DairyFlow: 30 minutes = 0.5 hours/month
- Time saved: 16 − 0.5 = **15.5 hours/month**
- Percentage reduction: (15.5 ÷ 16) × 100 = **96.875% ≈ 96.9%**

**2. Reduction in billing disputes**

- Current illustrative baseline: 12 disputes/month
- Expected target: 3 or fewer disputes/month
- Expected reduction: (12 − 3) ÷ 12 × 100 = **75%**

### Sample Billing Calculation

DairyFlow automatically considers subscription pauses when calculating customer bills.

Example: A customer subscribes to 1 litre of milk per day at ₹56 per litre for November.

- Total days: 30
- Paused days: 5
- Eligible billing days: 30 − 5 = 25
- Daily quantity: 1 litre
- Price per litre: ₹56

**Final bill = 25 × 1 × ₹56 = ₹1,400**

Paused days are excluded from billing, helping prevent incorrect charges and reduce customer disputes.

### Overall Value

DairyFlow aims to help dairy businesses:

- Save time spent on manual billing and record management.
- Reduce billing errors and customer disputes.
- Maintain accurate delivery and subscription records.
- Improve transparency for customers.
- Manage daily operations through a single connected platform.

*Note: The before-and-after figures are illustrative business estimates and proposed targets, not measured results from a live dairy deployment. The ₹1,400 invoice is a sample calculation using demo data.*

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS version)
- npm
- A Supabase project

### Installation

1. Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/di-sprint-dhruthi.git
```

2. Navigate to the project directory:

```bash
cd di-sprint-dhruthi
```

3. Install dependencies:

```bash
npm install
```

4. Configure your Supabase environment variables using the names expected by the Supabase client configuration.

Create a local `.env` file using your own project credentials. Never commit this file.

5. Start the development server:

```bash
npm run dev
```

6. Open the local URL displayed in your terminal.

## 📁 Project Structure

```text
DairyFlow/
├── public/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── integrations/
│   │   └── supabase/
│   ├── lib/
│   ├── routes/
│   ├── test/
│   ├── router.tsx
│   └── styles.css
├── supabase/
├── .gitignore
├── package.json
└── README.md
```

## 🔮 Future Enhancements

- Secure authentication and role-based authorization.
- Automated payment integration.
- WhatsApp notifications for delivery and subscription updates.
- Advanced business analytics and revenue forecasting.
- Mobile-friendly delivery staff experience.
- Multi-dairy support.

## 🎓 Project Information

**Project:** DairyFlow – Smart Dairy Subscription Management

**Sprint:** Digital Innovators Sprint 2026

**Category:** Software Development / Business Process Automation

**Development Approach:** AI-assisted development with Lovable, React, TypeScript, and Supabase.

---

## 👩‍💻 Developed By

**Dhruthi**

Information Science and Engineering

The National Institute of Engineering, Mysuru

---

<p align="center">
  <strong>DairyFlow – Less time managing records. More time running the dairy. 🥛</strong>
</p>


**Live app**: https://screenshot-to-scene-1419.lovable.app

**Demo video**: https://www.loom.com/share/609b6120ebd34585a137e43cf15f8f5a

## Application Screenshots

### Owner Dashboard
[![Owner Dashboard](screenshots/owner-dashboard.png)](https://github.com/dhruthi0608/di-sprint-dhruthi/blob/main/owner-dashboard.png)

### Customer Portal
[![Customer Portal](screenshots/customer-portal.png)](https://github.com/dhruthi0608/di-sprint-dhruthi/blob/main/customer-dashboard.png)

### Delivery Staff Portal
https://github.com/dhruthi0608/di-sprint-dhruthi/blob/main/deliverystaff-dashboard.png

### Billing and Invoices
[![Billing and Invoices](screenshots/billing.png)](https://github.com/dhruthi0608/di-sprint-dhruthi/blob/main/billing-overview.png)

### Owner Analytics
https://github.com/dhruthi0608/di-sprint-dhruthi/blob/main/owner-analytics.png

### Deliveries
https://github.com/dhruthi0608/di-sprint-dhruthi/blob/main/deliveries.png
