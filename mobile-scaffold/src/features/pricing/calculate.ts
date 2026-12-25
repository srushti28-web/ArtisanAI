// TEMPORARY frontend calculation. The backend calculation will replace this file.
export const COST_MODES = ['Per unit', 'Per batch'] as const;
export type CostMode = (typeof COST_MODES)[number];

export type PricingForm = {
  material: string; labour: string; other: string; quantity: string;
  margin: string; discount: string; commission: string;
};

export type PricingInput = { [K in keyof PricingForm]: number } & { mode: CostMode };

export type PricingResult = {
  totalCost: number; costPerUnit: number; minimumPrice: number;
  recommendedPrice: number; projectedProfit: number;
};

const LABELS: Record<keyof PricingForm, string> = {
  material: 'Material cost', labour: 'Labour cost', other: 'Other expenses',
  quantity: 'Batch quantity', margin: 'Profit margin', discount: 'Discount',
  commission: 'Platform commission',
};

export function validate(form: PricingForm, mode: CostMode):
  { input: PricingInput; error: null } | { input: null; error: string } {
  const fail = (error: string) => ({ input: null, error });
  const input: PricingInput = { mode, material: 0, labour: 0, other: 0, quantity: 0,
    margin: 0, discount: 0, commission: 0 };
  for (const key of Object.keys(LABELS) as (keyof PricingForm)[]) {
    const raw = form[key].trim();
    if (!raw && (key === 'material' || key === 'quantity' || key === 'margin')) {
      return fail(`Enter ${LABELS[key].toLowerCase()}.`);
    }
    if (raw && !/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(raw)) {
      return fail(`${LABELS[key]} must be a number, 0 or more, with up to 2 decimals.`);
    }
    input[key] = Number(raw);
  }
  if (!Number.isInteger(input.quantity) || input.quantity < 1) return fail('Batch quantity must be a whole number, 1 or more.');
  if (input.material + input.labour + input.other <= 0) return fail('Total cost must be more than 0.');
  if (input.discount >= 100) return fail('Discount must be below 100%.');
  if (input.margin + input.commission >= 100) return fail('Margin and commission together must be below 100%.');
  return { input, error: null };
}

const roundUp = (value: number) => Math.ceil(value * 100 - 1e-7) / 100;
const round = (value: number) => Math.round(value * 100) / 100;

export function calculate(input: PricingInput): PricingResult {
  const entered = input.material + input.labour + input.other;
  const totalCost = input.mode === 'Per unit' ? entered * input.quantity : entered;
  const costPerUnit = totalCost / input.quantity;
  const keep = 1 - input.commission / 100;
  const afterDiscount = 1 - input.discount / 100;
  const minimumPrice = roundUp(costPerUnit / keep / afterDiscount);
  // Margin is the profit share of what the customer pays.
  const recommendedPrice = roundUp(costPerUnit / (keep - input.margin / 100) / afterDiscount);
  const projectedProfit = (recommendedPrice * afterDiscount * keep - costPerUnit) * input.quantity;
  return {
    totalCost: round(totalCost), costPerUnit: round(costPerUnit), minimumPrice,
    recommendedPrice, projectedProfit: round(projectedProfit),
  };
}
