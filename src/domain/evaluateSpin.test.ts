import { describe, expect, test } from "vitest";
import { evaluateSpin } from "./evaluateSpin";
import type { Prize, RiskConfig } from "../types";

const riskConfig: RiskConfig = {
  stockCapEnabled: true,
  timeReleaseEnabled: true,
  antiFraudEnabled: true,
  timeSlotStart: "19:30",
  timeSlotEnd: "21:00",
  simulatedHour: 20,
  simulatedMinute: 15,
  boostedMultiplier: 5,
};

describe("evaluateSpin", () => {
  test("downgrades premium prize when stock is exhausted", () => {
    const prizes: Prize[] = [
      {
        id: "gold10g",
        level: "Hadiah Utama",
        levelZh: "特等奖",
        label: "Gold 10gr",
        labelZh: "Gold 10gr",
        iconName: "Coins",
        baseProbability: 1,
        initialStock: 0,
        currentStock: 0,
        weeklyCap: 0,
        color: "#D4AF37",
        textColor: "#111827",
      },
      {
        id: "whitepaper",
        level: "Juara 5",
        levelZh: "第五名",
        label: "Whitepaper",
        labelZh: "Whitepaper",
        iconName: "BookOpen",
        baseProbability: 0,
        initialStock: 10,
        currentStock: 10,
        weeklyCap: 10,
        color: "#3b82f6",
        textColor: "#ffffff",
      },
    ];

    const result = evaluateSpin({
      prizes,
      riskConfig,
      isGoldenHour: true,
      roll: 0,
      allowPremiumWins: true,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.isDowngraded).toBe(true);
    expect(result.winningPrize.id).toBe("whitepaper");
    expect(result.originalPrize?.id).toBe("gold10g");
  });

  test("selects prize based on probability", () => {
    const prizes: Prize[] = [
      {
        id: "prizeA",
        level: "A",
        levelZh: "A",
        label: "Prize A",
        labelZh: "Prize A",
        iconName: "Star",
        baseProbability: 90,
        initialStock: 10,
        currentStock: 10,
        weeklyCap: 10,
        color: "#ff0000",
        textColor: "#ffffff",
      },
      {
        id: "prizeB",
        level: "B",
        levelZh: "B",
        label: "Prize B",
        labelZh: "Prize B",
        iconName: "Circle",
        baseProbability: 10,
        initialStock: 10,
        currentStock: 10,
        weeklyCap: 10,
        color: "#00ff00",
        textColor: "#000000",
      },
    ];

    const result = evaluateSpin({
      prizes,
      riskConfig,
      isGoldenHour: false,
      roll: 0.95,
      allowPremiumWins: true,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.winningPrize.id).toBe("prizeB");
  });

  test("returns error when no drawable prizes", () => {
    const prizes: Prize[] = [
      {
        id: "prizeA",
        level: "A",
        levelZh: "A",
        label: "Prize A",
        labelZh: "Prize A",
        iconName: "Star",
        baseProbability: 0,
        initialStock: 0,
        currentStock: 0,
        weeklyCap: 0,
        color: "#ff0000",
        textColor: "#ffffff",
      },
    ];

    const result = evaluateSpin({
      prizes,
      riskConfig,
      isGoldenHour: false,
      roll: 0.5,
      allowPremiumWins: true,
    });

    expect(result.ok).toBe(false);
    const errorResult = result as { ok: false; error: string };
    expect(errorResult.error).toBe("No drawable prizes available.");
  });

  test("applies golden hour multiplier", () => {
    const prizes: Prize[] = [
      {
        id: "gold10g",
        level: "Utama",
        levelZh: "特等奖",
        label: "Gold",
        labelZh: "Gold",
        iconName: "Coins",
        baseProbability: 1,
        initialStock: 10,
        currentStock: 10,
        weeklyCap: 10,
        color: "#D4AF37",
        textColor: "#111827",
      },
      {
        id: "whitepaper",
        level: "Juara 5",
        levelZh: "第五名",
        label: "Whitepaper",
        labelZh: "Whitepaper",
        iconName: "BookOpen",
        baseProbability: 10,
        initialStock: 10,
        currentStock: 10,
        weeklyCap: 10,
        color: "#3b82f6",
        textColor: "#ffffff",
      },
    ];

    const result = evaluateSpin({
      prizes,
      riskConfig,
      isGoldenHour: true,
      roll: 0.05,
      allowPremiumWins: true,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.winningPrize.id).toBe("gold10g");
  });
});