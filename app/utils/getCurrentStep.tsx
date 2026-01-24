// utils/getCurrentStep.ts
import { SummaryType } from "../types/produit-type";

export function getCurrentStep(data: SummaryType): number {
  if (!data.inStockCount) return 0;
  if (!data.outOfStockCount) return 0;
  if (!data.lowStockCount) return 0;
  if (!data.criticalProducts) 0;
  return 3;
}