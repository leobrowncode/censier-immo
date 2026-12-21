export interface MortgageSimulation {
  notaryFees: number;
  totalProjectCost: number;
  downPaymentAmount: number;
  loanAmount: number;
  monthlyPayment: number;
  totalInterest: number;
}

export function calculateMortgage(
  price: number,
  downPaymentPercent = 20,
  years = 20,
  annualRatePercent = 3.4,
  notaryRatePercent = 7.5
): MortgageSimulation {
  const safePrice = Math.max(0, price);
  const notaryFees = Math.round(safePrice * (notaryRatePercent / 100));
  const totalProjectCost = safePrice + notaryFees;
  const downPaymentAmount = Math.round(
    totalProjectCost * (Math.min(Math.max(downPaymentPercent, 0), 95) / 100)
  );
  const loanAmount = Math.max(0, totalProjectCost - downPaymentAmount);

  const months = Math.max(1, years * 12);
  const monthlyRate = annualRatePercent / 100 / 12;

  let monthlyPayment = 0;
  if (loanAmount > 0) {
    if (monthlyRate <= 0) {
      monthlyPayment = loanAmount / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPayment = (loanAmount * (monthlyRate * factor)) / (factor - 1);
    }
  }

  const roundedMonthly = Math.round(monthlyPayment);
  const totalPaid = roundedMonthly * months;
  const totalInterest = Math.max(0, totalPaid - loanAmount);

  return {
    notaryFees,
    totalProjectCost,
    downPaymentAmount,
    loanAmount,
    monthlyPayment: roundedMonthly,
    totalInterest,
  };
}

// Zalando Sans Expanded draws the narrow no-break space Intl uses for
// thousands with almost no width, so "1 180 000" would read "1180000".
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, "\u00a0");
}

export function formatEuros(value: number): string {
  return `${formatNumber(Math.round(value))} €`;
}

export function formatCompactPrice(
  price: number,
  transaction: "vente" | "location"
): string {
  if (transaction === "location") {
    return `${formatNumber(Math.round(price))} €`;
  }
  if (price >= 1_000_000) {
    const millions = (price / 1_000_000).toFixed(2).replace(".", ",");
    return `${millions} M€`;
  }
  return `${Math.round(price / 1000)} k€`;
}
