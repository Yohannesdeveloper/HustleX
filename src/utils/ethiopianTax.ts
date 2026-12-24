/**
 * Ethiopian Employment Income Tax & Pension Calculator
 * Based on Federal Income Tax Proclamation No. 979/2016 (Schedule A, Monthly ETB)
 * and Private Organization Employees Pension Proclamation No. 1268/2022 (7% employee, 11% employer).
 */

export interface TaxBracket {
  min: number;
  max: number;
  rate: number;
  deduction: number;
}

export const ETHIOPIAN_MONTHLY_TAX_BRACKETS: TaxBracket[] = [
  { min: 0, max: 600, rate: 0, deduction: 0 },
  { min: 600, max: 1650, rate: 0.1, deduction: 60 },
  { min: 1650, max: 3200, rate: 0.15, deduction: 142.5 },
  { min: 3200, max: 5250, rate: 0.2, deduction: 302.5 },
  { min: 5250, max: 7800, rate: 0.25, deduction: 565 },
  { min: 7800, max: 10900, rate: 0.3, deduction: 955 },
  { min: 10900, max: Infinity, rate: 0.35, deduction: 1500 },
];

export interface SalaryCalculationResult {
  grossSalary: number;
  taxableIncome: number;
  incomeTax: number;
  employeePension: number;
  employerPension: number;
  netSalary: number;
  effectiveTaxRate: number;
  marginalTaxRate: number;
}

export function calculateIncomeTax(taxableMonthlyEtb: number): {
  incomeTax: number;
  marginalTaxRate: number;
} {
  const income = Math.max(0, Number(taxableMonthlyEtb) || 0);
  if (income <= 600) {
    return { incomeTax: 0, marginalTaxRate: 0 };
  }
  const bracket =
    ETHIOPIAN_MONTHLY_TAX_BRACKETS.find((b) => income > b.min && income <= b.max) ||
    ETHIOPIAN_MONTHLY_TAX_BRACKETS[ETHIOPIAN_MONTHLY_TAX_BRACKETS.length - 1];
  const incomeTax = Math.max(0, income * bracket.rate - bracket.deduction);
  return {
    incomeTax: Number(incomeTax.toFixed(2)),
    marginalTaxRate: bracket.rate,
  };
}

export function calculateGrossToNet(
  grossMonthlyEtb: number,
  options: { includePension?: boolean; nonTaxableAllowance?: number } = {}
): SalaryCalculationResult {
  const gross = Math.max(0, Number(grossMonthlyEtb) || 0);
  const nonTaxable = Math.min(gross, Math.max(0, Number(options.nonTaxableAllowance) || 0));
  const taxableIncome = Math.max(0, gross - nonTaxable);
  const includePension = options.includePension !== false;

  const { incomeTax, marginalTaxRate } = calculateIncomeTax(taxableIncome);
  const employeePension = includePension ? Number((taxableIncome * 0.07).toFixed(2)) : 0;
  const employerPension = includePension ? Number((taxableIncome * 0.11).toFixed(2)) : 0;
  const netSalary = Math.max(0, Number((gross - incomeTax - employeePension).toFixed(2)));
  const effectiveTaxRate = gross > 0 ? Number(((incomeTax / gross) * 100).toFixed(2)) : 0;

  return {
    grossSalary: Number(gross.toFixed(2)),
    taxableIncome: Number(taxableIncome.toFixed(2)),
    incomeTax,
    employeePension,
    employerPension,
    netSalary,
    effectiveTaxRate,
    marginalTaxRate: Number((marginalTaxRate * 100).toFixed(0)),
  };
}

export function calculateNetToGross(
  targetNetMonthlyEtb: number,
  options: { includePension?: boolean; nonTaxableAllowance?: number } = {}
): SalaryCalculationResult {
  const targetNet = Math.max(0, Number(targetNetMonthlyEtb) || 0);
  if (targetNet === 0) {
    return calculateGrossToNet(0, options);
  }

  let low = targetNet;
  let high = targetNet * 2.2 + 5000;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    const res = calculateGrossToNet(mid, options);
    if (res.netSalary < targetNet) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return calculateGrossToNet(Number(((low + high) / 2).toFixed(2)), options);
}
