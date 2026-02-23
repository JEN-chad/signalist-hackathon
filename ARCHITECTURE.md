# System Architecture Documentation

## 1️⃣ System Overview
The system is a production Next.js 16 App Router full-stack application that provides users with a financial dashboard, combining personal financial data with macroeconomic indicators. It assesses user financial health with a dynamic Decision Engine, simulates purchase impacts, monitors macroeconomic conditions using Inngest background jobs, and delivers personalized, AI-summarized market news via Gemini.

## 2️⃣ High-Level Architecture Diagram (Mermaid)

```mermaid
graph TD
    A[User] -->|Accesses UI| B[Dashboard Page]
    A -->|Submits Data| C[Finance Setup Page]
    
    B -->|getFinancialDashboardData| D[Server Action: decision-engine.actions.ts]
    C -->|saveFinancialProfile| E[Server Action: setup.actions.ts]
    
    D --> F[Decision Engine]
    D --> G[(MongoDB Mongoose)]
    E --> G
    
    H[Inngest Background Jobs] -->|macroEnvironmentMonitor| I[Finnhub API]
    H -->|sendDailyNewsSummary| J[AI Layer: Gemini Flash Lite]
    H -->|sendSignUpEmail| J
    H -->|Stores Snapshot| G
    
    F -->|Reads| G
    I -->|Fetches Data| H
    J -->|Generates Summaries| H
```

## 3️⃣ Data Models (Extract from Schemas)
Implementations found in `database/models`:
- **User** (Implicitly used by auth layer)
- **FinancialProfile** (`financialProfile.model.ts`):
  - `userId`: string
  - `monthlyIncome`: number
  - `monthlyExpenses`: number
  - `savings`: number
  - `debt`: number
  - `riskTolerance`: string
- **MacroSnapshot** (`macroSnapshot.model.ts`):
  - `inflationRate`: number
  - `interestRate`: number
  - `marketVolatility`: number
  - `gdpTrend`: number
  - `defensiveMode`: boolean
  - `createdAt`: Date
- **Alert** (`alert.model.ts`):
  - `userId`: string
  - `symbol`: string
  - `company`: string
  - `logoUrl`: string (optional)
  - `condition`: 'greater' | 'less' | 'equal'
  - `targetPrice`: number
  - `frequency`: 'once' | 'daily'
  - `isActive`: boolean
  - `createdAt`: Date
- **Watchlist** (`watchlist.model.ts`):
  - `userId`: string
  - `symbol`: string
  - `company`: string
  - `addedAt`: Date
- **Simulation** (`simulation.model.ts`):
  - `userId`: string
  - `purchaseAmount`: number
  - `predictedScoreAfterPurchase`: number
  - `dtiAfterPurchase`: number
  - `emergencyFundMonthsAfterPurchase`: number
  - `createdAt`: Date

## 4️⃣ Decision Engine Breakdown
**Location:** `lib/actions/decision-engine.actions.ts`
- **DTI Calculation:** Divides monthly `debt` payments by gross `monthlyIncome`. Returns 1 (100%) if income is 0.
- **Emergency Fund Calculation:** Calculates how many months of `monthlyExpenses` the `savings` can cover.
- **Financial Health Score:** 
  - Starts at 0, with a maximum of 100 before macro adjustments.
  - **Savings Buffer Score:** Up to 50 points, scaled based on `emergencyMonths` / 6.
  - **Debt Ratio Score:** Up to 50 points, scaled linearly such that 0% DTI gives 50 and 36% DTI drops to 0.
- **Macro Defensive Mode Influence:** If `macro.defensiveMode` is true, a strict 20% penalty is applied (`score * 0.8`), reflecting harsh economic conditions.
- **Simulation Logic:** `simulatePurchaseImpact` calculates the future impact of a purchase on `savings` and `debt` dynamically without committing to the database.

## 5️⃣ Macro-Aware System
- **Storage:** Macro indicators are stored as a timeseries log in the `MacroSnapshot` MongoDB collection.
- **Trigger/Cron:** Managed by Inngest cron job `macroEnvironmentMonitor` running every 6 hours (`0 */6 * * *`). It fetches the `SPY` quote from Finnhub to gauge volatility and triggers `defensiveMode = true` if mocked inflation > 3.0 and volatility > 1.5%.
- **Manual Overrides:** Can be saved via the `finance-setup` page using `saveMacroSnapshot` (`setup.actions.ts`).
- **Dashboard Consumption:** The macro state is queried in `getFinancialDashboardData` using a `findOne().sort({ createdAt: -1 })` query, which propagates the `defensiveMode` flag up to the score calculator and ui layer.

## 6️⃣ Dashboard Data Flow
1. **Dashboard UI** (`app/(root)/dashboard/page.tsx`) renders dynamically using `export const dynamic = "force-dynamic"`.
2. Calls `getFinancialDashboardData()`.
3. Action fetches the User Session using Better Auth.
4. Performs database `.lean()` queries to MongoDB for `FinancialProfile` and the latest `MacroSnapshot`.
5. Evaluates User data computing DTI, Emergency Fund, and Score via `calculateFinancialHealthScore()`.
6. Resolves payload containing `{ health, profile, macro }`.
7. Client UI evaluates `riskColor` and `riskLabel` thresholds (< 40 Risk Zone, < 70 Moderate, >= 70 Stable).
8. Renders Defensive Mode Crisis Banner dynamically if `macro.defensiveMode` returns true.

## 7️⃣ Security Boundaries
- **Server Actions:** Business logic and data layer interactions are isolated in actions (e.g., `decision-engine.actions.ts`, `setup.actions.ts`, `finnhub.actions.ts`) secured by `'use server'`.
- **Database Access Restriction:** MongoDB queries are fully walled inside the backend. Client components receive sanitized JSON payloads via async server boundaries.
- **API Keys:** Keys like `FINNHUB_API_KEY` are read natively from `.env` inside server environments. Not exposed to client bundles unless optionally defined with `NEXT_PUBLIC_`.
- **Session Handling:** Secure authorization is evaluated using `auth.api.getSession({ headers })` directly sourced through Better Auth APIs.

## 8️⃣ Background Workflows
**Location:** `app/api/inngest/route.ts` & `lib/inngest/functions.ts`
- **Sign Up Email (`sendSignUpEmail`):** Triggered by event `app/user.created`. Harnesses `gemini-2.5-flash-lite` AI to write a personalized onboarding email adapting to the user's investment goals and risk tolerance.
- **Daily News Summary (`sendDailyNewsSummary`):** Scheduled cron job (`0 12 * * *`). Aggregates users, fetches relevant custom watchlist stock news via Finnhub, summarizes the content securely via the Gemini Flash Lite engine, and orchestrates Nokemailer delivery.
- **Macro Monitor (`macroEnvironmentMonitor`):** Scheduled cron job (`0 */6 * * *`). Queries Finnhub for real-time `SPY` ETF pricing to derive trailing volatility. Produces and logs `MacroSnapshot` instances to steer the platform's defensive modes.

## 9️⃣ Final System Positioning
Based strictly on the codebase implementation, the platform has evolved into an **AI-Enhanced, Macro-Aware Personal Finance & Market Tracking Engine**. It tightly bridges individualized financial planning architectures (Debt & Savings ratios) with scalable macroeconomic intelligence structures. The system autonomously adjusts client advisory scoring through automated macro monitoring while continuously pushing curated generative AI digests to maintain strong situational awareness.
