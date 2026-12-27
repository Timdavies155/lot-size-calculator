import type { Instrument } from "./instruments.ts";

export interface CalcInput {
  balance: number; riskPercent: number; entry: number; stopLoss: number;
  takeProfit?: number; leverage?: number; contractSizeOverride?: number;
}
export interface CalcResult {
  riskAmount: number; stopDistance: number; stopPips: number;
  exactLot: number; lotSize: number; belowMinimum: boolean;
  moneyAtRisk: number; pipValue: number; margin: number | null;
  potentialProfit: number | null; rewardToRisk: number | null;
  warnings: string[];
}
const round = (n:number,d=8)=>Number(n.toFixed(d));

export function calculateLotSize(instrument: Instrument, input: CalcInput): CalcResult {
  const contractSize = input.contractSizeOverride && input.contractSizeOverride > 0
    ? input.contractSizeOverride : instrument.contractSize;
  const riskAmount = input.balance * input.riskPercent / 100;
  const stopDistance = Math.abs(input.entry - input.stopLoss);
  const warnings: string[] = [];
  if (!(input.balance > 0)) warnings.push("Enter an account balance above zero.");
  if (!(input.riskPercent > 0)) warnings.push("Enter a risk percentage above zero.");
  if (input.riskPercent > 2) warnings.push("Risk above 2% per trade is aggressive. Consider reducing it.");
  if (!(stopDistance > 0)) warnings.push("Entry and stop loss must be different.");
  const exactLot = stopDistance > 0 && contractSize > 0
    ? riskAmount / (stopDistance * contractSize) : 0;
  // Always round DOWN to the broker lot step so planned risk is never exceeded by rounding.
  const lotSize = round(Math.floor(exactLot / instrument.lotStep) * instrument.lotStep, 6);
  const belowMinimum = exactLot > 0 && lotSize < instrument.minLot;
  if (belowMinimum) warnings.push(
    `Exact size ${exactLot.toFixed(4)} is below the minimum lot ${instrument.minLot}. ` +
    "Do not force the minimum lot — it would risk more than planned.");
  const moneyAtRisk = lotSize * stopDistance * contractSize;
  const pipValue = lotSize * instrument.pipSize * contractSize;
  const margin = input.leverage && input.leverage > 0
    ? (input.entry * contractSize * lotSize) / input.leverage : null;
  let potentialProfit: number | null = null;
  let rewardToRisk: number | null = null;
  if (input.takeProfit && input.takeProfit > 0 && stopDistance > 0) {
    const tpDistance = Math.abs(input.takeProfit - input.entry);
    potentialProfit = lotSize * tpDistance * contractSize;
    rewardToRisk = tpDistance / stopDistance;
  }
  return {
    riskAmount: round(riskAmount,2), stopDistance: round(stopDistance,6),
    stopPips: instrument.pipSize > 0 ? round(stopDistance / instrument.pipSize,1) : 0,
    exactLot: round(exactLot,6), lotSize, belowMinimum,
    moneyAtRisk: round(moneyAtRisk,2), pipValue: round(pipValue,4),
    margin: margin === null ? null : round(margin,2),
    potentialProfit: potentialProfit === null ? null : round(potentialProfit,2),
    rewardToRisk: rewardToRisk === null ? null : round(rewardToRisk,2),
    warnings,
  };
}
export function riskTable(instrument: Instrument, input: Omit<CalcInput,"riskPercent">) {
  return [0.25,0.5,1,2,3,5].map(riskPercent => {
    const r = calculateLotSize(instrument, {...input, riskPercent});
    // Balance left after 10 straight losses at this fixed % of a shrinking balance.
    const after10 = input.balance * Math.pow(1 - riskPercent/100, 10);
    return { riskPercent, lotSize: r.lotSize, moneyAtRisk: r.moneyAtRisk,
      drawdown10Losses: round(input.balance - after10,2) };
  });
}
