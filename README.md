# 🥛 DairyFlow – Smart Dairy Subscription & Delivery Management

**Simplifying dairy operations through connected portals, intelligent subscription management, delivery tracking, and transparent billing.**

<p align="center">
  <strong>Built for the Digital Innovators Sprint 2026</strong>
</p>

---

**Live app**: https://screenshot-to-scene-1419.lovable.app
**Demo video**: https://www.loom.com/share/609b6120ebd34585a137e43cf15f8f5a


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

## 📊 Business Impact – Illustrative Targets

For the Gokula Fresh Dairy client scenario:

| Metric | Current Scenario | Target with DairyFlow |
|---|---:|---:|
| Monthly billing effort | 16 hours | 30 minutes |
| Monthly billing disputes | 12 | 3 or fewer |
| Monthly time saved | — | 15.5 hours |
| Billing effort reduction | — | 96.9% |

**Note:** These figures are projected targets based on the client scenario, not measured production outcomes.

### Example Billing Calculation

Consider a customer subscribed to 1 litre of milk per day at ₹56 per litre.

- Total days in the month: 30
- Subscription pause: 5 days
- Eligible delivery days: 25
- Daily milk quantity: 1 litre
- Price per litre: ₹56

**Monthly Bill = 25 × 1 × ₹56 = ₹1,400**

The calculation excludes paused days.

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




This project was built with [Lovable](https://lovable.dev).

**Live app**: https://screenshot-to-scene-1419.lovable.app
**Demo video**: https://www.loom.com/share/609b6120ebd34585a137e43cf15f8f5a

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/35cb9177-97fb-410f-b4e1-76f23a85d174).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
