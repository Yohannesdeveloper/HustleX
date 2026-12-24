import test from "node:test";
import assert from "node:assert/strict";

// Mirror of ETHIOPIAN_MONTHLY_TAX_BRACKETS from src/utils/ethiopianTax.ts for pure Node verification
const BRACKETS = [
  { min: 0, max: 600, rate: 0, deduction: 0 },
  { min: 600, max: 1650, rate: 0.1, deduction: 60 },
  { min: 1650, max: 3200, rate: 0.15, deduction: 142.5 },
  { min: 3200, max: 5250, rate: 0.2, deduction: 302.5 },
  { min: 5250, max: 7800, rate: 0.25, deduction: 565 },
  { min: 7800, max: 10900, rate: 0.3, deduction: 955 },
  { min: 10900, max: Infinity, rate: 0.35, deduction: 1500 },
];

function calcTax(income) {
  if (income <= 600) return 0;
  const b = BRACKETS.find((x) => income > x.min && income <= x.max) || BRACKETS[BRACKETS.length - 1];
  return Number(Math.max(0, income * b.rate - b.deduction).toFixed(2));
}

test("Ethiopian Proclamation 979/2016 tax brackets match statutory rates", () => {
  assert.equal(calcTax(600), 0);
  assert.equal(calcTax(1500), 90);
  assert.equal(calcTax(3000), 307.5);
  assert.equal(calcTax(5000), 697.5);
  assert.equal(calcTax(7000), 1185);
  assert.equal(calcTax(10000), 2045);
  assert.equal(calcTax(25000), 7250);
});
