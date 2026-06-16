import type { Prize, RiskConfig } from "../types";

export type SpinEvaluation =
  | {
      ok: true;
      winningPrize: Prize;
      originalPrize?: Prize;
      isDowngraded: boolean;
      reason?: string;
    }
  | {
      ok: false;
      error: string;
    };

export function evaluateSpin(params: {
  prizes: Prize[];
  riskConfig: RiskConfig;
  isGoldenHour: boolean;
  roll?: number;
  allowPremiumWins: boolean;
}): SpinEvaluation {
  const { prizes, roll = Math.random(), allowPremiumWins, isGoldenHour, riskConfig } = params;
  
  const premiumPrizeIds = ["gold10g", "ninja250", "macbook", "iphone16"];
  
  const weighted = prizes.map((prize) => {
    if (!allowPremiumWins && premiumPrizeIds.includes(prize.id)) {
      return { ...prize, effectiveProbability: 0 };
    }
    const multiplier = isGoldenHour ? riskConfig.boostedMultiplier : 1;
    return { ...prize, effectiveProbability: prize.baseProbability * multiplier };
  });

  const total = weighted.reduce((sum, item) => sum + item.effectiveProbability, 0);
  if (total <= 0) {
    return { ok: false, error: "No drawable prizes available." };
  }

  let cursor = 0;
  let selected = weighted[weighted.length - 1];
  for (const item of weighted) {
    cursor += item.effectiveProbability / total;
    if (roll <= cursor) {
      selected = item;
      break;
    }
  }

  if (premiumPrizeIds.includes(selected.id) && selected.currentStock <= 0) {
    const fallback = prizes.find((item) => item.id === "whitepaper");
    if (!fallback) {
      return { ok: false, error: "Fallback prize not found." };
    }
    return {
      ok: true,
      winningPrize: fallback,
      originalPrize: prizes.find((item) => item.id === selected.id),
      isDowngraded: true,
      reason: "Premium stock exhausted.",
    };
  }

  return {
    ok: true,
    winningPrize: prizes.find((item) => item.id === selected.id) ?? prizes[0],
    isDowngraded: false,
  };
}