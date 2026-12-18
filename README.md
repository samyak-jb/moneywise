# MoneyWise

MoneyWise is a 100% client-side browser-based pocket money, expense, and savings goal tracker designed for Indian students. Built with a modern Fintech Bento aesthetic, it formats all figures in Indian Rupees (₹) with Indian comma grouping and persists all records privately in browser `localStorage`—with zero backend, authentication, or external API calls.

On first visit, MoneyWise pre-loads sample data for **Kabir** (saving `₹2,000` for **Headphones** by `31 January` with 9 realistic student transactions across Pocket Money, Food & Snacks, Travel, Books, and Entertainment). A Settings menu provides **Load Sample Data**, **Reset Data**, student name customization, and a **Light/Dark** mode toggle.

---

## Core Features (F1–F6)

- **F1 — Add Entry & Strict Validation**: Responsive modal on desktop and slide-up bottom drawer on mobile supporting Date (with Today/Yesterday shortcuts), Money In / Money Out toggle, Category (`Pocket Money`, `Food & Snacks`, `Travel`, `Books`, `Entertainment`, `Other`), Amount (`₹`), and optional Note. Rejects blank required fields, amounts `<= 0`, and invalid or impossible calendar dates with inline red error messages.
- **F2 — Saved History**: Displays all transactions sorted newest-first and automatically persisted in `localStorage`.
- **F3 — Edit & Delete with Undo**: Every transaction row supports pre-filled **Edit** and instant **Delete** with a 6-second **Undo** toast banner. All KPIs, charts, goal progress, alerts, budgets, and badges recalculate immediately.
- **F4 — Filter & Search**: Instant search by note or category, interactive Category filter buttons, Money In / Out segmented filter, and Date Range presets (`All Time`, `This Week` strictly covering today and the 6 preceding days, `This Month`, and `Custom Range`).
- **F5 — Dashboard & Savings Goal**: Three Bento KPI cards (`Total Received`, `Total Spent`, `Current Balance`), an interactive Recharts **Spending by Category** Donut Chart with a **Bar Chart** toggle and tooltips, and an Indigo **Savings Goal** progress card with an **Edit Goal** modal validating target amount `> 0` and valid dates.
- **F6 — Smart Alerts**: Live alert banners recalculating automatically from your data:
  - **Date-based Goal Alert**: Daily savings pace (`Save ₹X a day to reach your goal in Y days`), plus clean handling for already-reached goals, final-day deadlines, and past-due dates.
  - **Category Share Alert**: Highlights your top spending category percentage and `₹` total.
  - **Activity & Streak Nudge**: Tracks recent transaction dates and active logging streaks.

---

## Insights / Coach Tab (Local Bonus Features)

All four Coach features run 100% locally from `localStorage` with zero API calls:

1. **Monthly Spending Budget**: Editable monthly spending cap (default `₹1,500`) compared against the current month's Money Out, featuring a color-changing progress bar (`green < 75%`, `amber 75–99%`, `red 100%+`).
2. **No-Spend Streak**: Counts consecutive calendar days with `₹0` expenses and displays a flame badge alongside your best no-spend streak.
3. **Savings Milestone Badges**: Five live unlockable badges (**First Entry**, **25% to Goal**, **Halfway There**, **Budget Boss**, and **Goal Crusher**) with clear locked/unlocked status indicators.
4. **Local Smart Money Coach**: Rule-based financial insights calculated directly from your real numbers (such as how trimming your top spending category by 20% saves `₹X` and accelerates your goal by `Y` days, monthly cap daily pacing, and pocket money retention rate).

---

## Tools & Tech Stack

- **Google AI Studio**
- **React** (`^19.0.1`)
- **TypeScript** (`^7.0.2`)
- **Tailwind CSS** (`^4.3.3`)
- **Recharts**
- **Lucide Icons** (`lucide-react`)
- **Browser `localStorage`** (100% client-side persistence)
