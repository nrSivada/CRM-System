export type DealStage = "Proposal" | "Negotiation" | "Won" | "Lost";

export interface Deal {
  _id: string;
  lead: string | { _id: string; name: string; company?: string };
  createdBy: string | { _id: string; name: string; email: string };
  title: string;
  value: number;
  stage: DealStage;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SalesPerformanceRow {
  userId: string;
  name: string;
  email: string;
  isBlocked: boolean;
  leadsHandled: number;
  converted: number;
  conversionRate: number;
  dealsWon: number;
  dealsLost: number;
  revenueWon: number;
}

export const DEAL_STAGES: DealStage[] = [
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
];

export const formatCurrency = (value: number) =>
  `₹${value.toLocaleString("en-IN")}`;