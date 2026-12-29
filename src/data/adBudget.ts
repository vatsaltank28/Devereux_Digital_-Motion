/**
 * Break-even arithmetic for the ad budget planner. Uses only the visitor's own numbers: it says what a campaign
 * must achieve to pay for itself, never what it will achieve. The ad budget and the management fee stay separate.
 */
export type SaleType = "direct" | "enquiry";

export interface BudgetInput {
  type: SaleType;
  /** Average sale, USD. */
  sale: number;
  /** Percent of a sale left after its direct costs. */
  margin: number;
  /** How many times a customer buys in total. */
  repeat: number;
  /** Percent of enquiries that become customers. Ignored for direct sales. */
  win: number;
  /** Monthly ad spend, paid to the platform. */
  spend: number;
  /** Monthly management fee, 0 when the visitor runs the ads. */
  fee: number;
}

export interface BudgetResult {
  /** What one customer leaves after direct costs, over all their purchases. Also the most one can cost to win. */
  worth: number;
  total: number;
  customers: number;
  /** Enquiries needed for that many customers. Null for direct sales. */
  enquiries: number | null;
  /** Ad spend available per customer or enquiry at break even. */
  target: number;
}

export function breakEven(i: BudgetInput): BudgetResult {
  const worth = (i.sale * i.margin * i.repeat) / 100;
  const total = i.spend + i.fee;
  // The tiny allowance stops rounding in the division from adding a customer that is not needed.
  const customers = Math.max(1, Math.ceil(total / worth - 1e-9));
  const enquiries = i.type === "enquiry" ? Math.ceil((customers * 100) / i.win - 1e-9) : null;
  return { worth, total, customers, enquiries, target: i.spend / (enquiries ?? customers) };
}
