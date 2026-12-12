# Home Expense Tracker (வீட்டுச் செலவுகள்)

A self-hosted, bilingual (**English / தமிழ்**) Progressive Web App (PWA) for tracking daily household expenses, monthly budgets, and recurring utilities like milk deliveries. Built for fast mobile entry on local home networks.

## Features

- **Bilingual Interface:** Instant toggle between English and Tamil across dashboards, forms, and categories.
- **Expense & Income Ledger:** Categorized daily transactions with tabular rupee (`₹`) alignment and quick filtering.
- **Daily Milk & Utility Tracker:** Dedicated widget to log daily quantities and calculate monthly totals automatically.
- **Mobile-First PWA:** Installable on Android and iOS home screens with offline-ready manifest support.
- **Self-Hosted & Private:** Runs locally on PostgreSQL with zero third-party cloud tracking.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database & ORM:** PostgreSQL + Prisma 7
- **Styling:** Tailwind CSS v4
- **Runtime:** Node.js 24 LTS

## Complete Installation Guide

### 1. Prerequisites
- **Node.js v24 LTS** (recommended via `nvm`)
- **PostgreSQL 15+**
- **Git**

### 2. Clone the Repository
```bash
git clone [https://github.com/Tusyaa8/home-expense.git](https://github.com/Tusyaa8/home-expense.git)
cd home-expense
