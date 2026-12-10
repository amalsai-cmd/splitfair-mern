<img width="1919" height="1200" alt="Screenshot 2026-12-10 213347" src="https://github.com/user-attachments/assets/339684ef-e08f-4b30-94b3-9d7e2a2f4f7a" />
<img width="1919" height="1200" alt="Screenshot 2026-12-10 213333" src="https://github.com/user-attachments/assets/b2614045-792d-4e35-80ac-a19f99b6a20a" />
<img width="1918" height="1111" alt="Screenshot 2026-12-10 210507" src="https://github.com/user-attachments/assets/f3a3054c-515b-45bc-814d-88faa0b269ba" />


# SplitFair — MERN Shared Expense & Debt Settlement Ledger

SplitFair is a full-stack web application built with MongoDB, Express.js, React.js, and Node.js that helps roommates, trip groups, and shared households log group expenses and compute the minimum number of transfers required to settle all balances.

## Features and Functionality
- Create group ledgers with named participants and currency labels.
- Log shared expenses with either **equal splits** across selected participants or **exact custom splits** validated against the total expense amount.
- Automatically aggregate net balances per member (paid minus owed) and compute simplified peer-to-peer settlement transfers on the backend.
- Record completed settlements (`PATCH`) and delete erroneous expenses (`DELETE`) with real-time recalculation.
- Client-side and Express middleware validation plus centralized error responses (`400`, `404`, `500`).

## Technologies Used
- **Frontend:** React 19, Vite, Fetch API
- **Backend:** Node.js, Express.js, CORS, dotenv
- **Database:** MongoDB, Mongoose
- **AI & Editor Tooling:** VS Code, CodeZero (`frigga.code0`) extension

## Application Architecture
- `backend/`: Express REST API (`/api/health`, `/api/groups`) organized into `routes`, `controllers`, `middleware`, `models`, `services`, and `config`.
  - `src/services/settlementService.js`: Pure business logic that calculates member net balances and runs a greedy min-cash-flow matching algorithm to minimize settlement transfers.
- `frontend/`: Modular React UI (`GroupSelector`, `CreateGroupForm`, `ExpenseForm`, `BalanceSummary`, `ExpenseList`) decoupled from HTTP calls via `src/api/groupsApi.js`.
- `MongoDB`: Stores `Group` documents containing embedded `expenses` and recorded `settlements` subdocuments for atomic balance updates.

## Setup and Installation Instructions
1. Clone the repository:
   ```bash
   git clone <YOUR_PUBLIC_GITHUB_REPO_URL>
   cd splitfair-mern
   ```
2. Install backend dependencies and create `.env`:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```
3. Install frontend dependencies and create `.env`:
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   ```
4. Ensure MongoDB is running locally or update `MONGODB_URI` in `backend/.env` with your MongoDB Atlas connection string.

## Instructions to Run the Application
1. Start the backend server (`http://localhost:5000`):
   ```bash
   cd backend
   npm run dev
   ```
2. In a second terminal, start the frontend dev server (`http://localhost:5173`):
   ```bash
   cd frontend
   npm run dev
   ```

## Screenshots or Short Demonstration
- Add screenshots or a short screen recording here showing:
  1. Creating a group (e.g., "Goa Trip" with 3–4 members).
  2. Logging an equal-split expense and a custom exact-split expense.
  3. Reviewing the simplified settlement transfers and clicking **Mark Settled** to zero out balances.

## AI Development Experience (Code0)
I used the **CodeZero (`frigga.code0`)** VS Code extension inside the workspace to inspect modules, design the balance-aggregation and debt-simplification flow, and review changes before accepting them.

### Specific Tasks Using Code0
1. **Debt Simplification Algorithm (`settlementService.js`):** Used Code0 to structure the net-balance calculation and greedy creditor/debtor matching in integer cents; independently verified edge cases where floating-point rounding could otherwise leave `0.01` discrepancies.
2. **Split Validation Middleware (`validateGroup.js`):** Used Code0 to draft request validation for equal vs. custom split payloads; independently tested mismatched split sums, unknown participant names, and negative amounts to confirm `400` responses.
3. **Subdocument Schema & Atomic Updates (`Group.js` & `groupController.js`):** Used Code0 to organize embedded `expenses` and `settlements` inside MongoDB `Group` documents; independently verified that deleting an expense immediately updates both net balances and suggested transfers.
4. **React Form & Settlement UI (`ExpenseForm.jsx` & `BalanceSummary.jsx`):** Used Code0 to wire dynamic split-mode switching (equal checkboxes vs. custom amount inputs) and live remaining-amount indicators; independently verified UI error handling when the backend rejects invalid inputs.
