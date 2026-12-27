import test from "node:test";
import assert from "node:assert/strict";
import { INSTRUMENTS } from "../src/lib/instruments.ts";
import { calculateLotSize, riskTable } from "../src/lib/calculator.ts";
const byId = (id:string) => INSTRUMENTS.find(i=>i.id===id)!;

test("gold: $1000 balance, 1% risk, $10 stop = 0.01 lot, $10 risk", () => {
  const r = calculateLotSize(byId("XAUUSD"), {balance:1000,riskPercent:1,entry:2650,stopLoss:2640,takeProfit:2670,leverage:100});
  assert.equal(r.lotSize, 0.01); assert.equal(r.moneyAtRisk, 10);
  assert.equal(r.potentialProfit, 20); assert.equal(r.rewardToRisk, 2);
});
test("EURUSD: $1000, 1%, 50 pip stop = 0.02 lot", () => {
  const r = calculateLotSize(byId("EURUSD"), {balance:1000,riskPercent:1,entry:1.085,stopLoss:1.08});
  assert.equal(r.lotSize, 0.02); assert.equal(r.moneyAtRisk, 10);
});
test("BTC: $1000, 1%, $1000 stop = 0.01 lot", () => {
  const r = calculateLotSize(byId("BTCUSD"), {balance:1000,riskPercent:1,entry:50000,stopLoss:49000});
  assert.equal(r.lotSize, 0.01); assert.equal(r.moneyAtRisk, 10);
});
test("below minimum lot warns instead of forcing size", () => {
  const r = calculateLotSize(byId("XAUUSD"), {balance:100,riskPercent:1,entry:2650,stopLoss:2640});
  assert.equal(r.exactLot, 0.001); assert.equal(r.belowMinimum, true);
  assert.ok(r.warnings.some(w=>w.includes("below the minimum")));
});
test("rounds down, never up", () => {
  const r = calculateLotSize(byId("EURUSD"), {balance:1450,riskPercent:1,entry:1.085,stopLoss:1.08});
  assert.equal(r.lotSize, 0.02); assert.ok(r.moneyAtRisk <= 14.5);
});
test("aggressive risk warns; synthetics present incl Jump 75", () => {
  const r = calculateLotSize(byId("XAUUSD"), {balance:1000,riskPercent:5,entry:2650,stopLoss:2640});
  assert.ok(r.warnings.some(w=>w.includes("aggressive")));
  assert.ok(INSTRUMENTS.some(i=>i.symbol==="Jump 75 Index"));
  assert.ok(INSTRUMENTS.filter(i=>i.category==="Synthetics").length >= 34);
});
test("risk table drawdown grows with risk %", () => {
  const t = riskTable(byId("XAUUSD"), {balance:1000,entry:2650,stopLoss:2640});
  assert.ok(t[5].drawdown10Losses > t[0].drawdown10Losses);
});
