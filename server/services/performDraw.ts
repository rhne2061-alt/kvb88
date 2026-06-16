import { getFirestoreInstance } from "../firebaseAdmin";
import { evaluateSpin } from "../../src/domain/evaluateSpin";
import type { Prize, RiskConfig, DrawResult } from "../../src/types";

export interface DrawParams {
  invitationCode: string;
  phoneNumber: string;
  deviceId: string;
}

export interface DrawOutcome {
  success: boolean;
  drawId?: string;
  prizeId?: string;
  isWin: boolean;
  message: string;
}

export const performDraw = async (params: DrawParams): Promise<DrawOutcome> => {
  const db = getFirestoreInstance();
  
  const { invitationCode, phoneNumber, deviceId } = params;
  
  const drawId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const batch = db.batch();

  try {
    const invitationDoc = await db.collection("invitationCodes").doc(invitationCode).get();
    if (!invitationDoc.exists) {
      return { success: false, isWin: false, message: "Invalid invitation code" };
    }

    const invitationData = invitationDoc.data();
    if (invitationData?.used) {
      return { success: false, isWin: false, message: "Invitation code already used" };
    }

    const phoneDoc = await db.collection("participants").doc(phoneNumber).get();
    if (phoneDoc.exists) {
      return { success: false, isWin: false, message: "Phone number already used" };
    }

    const deviceDoc = await db.collection("participants").doc(deviceId).get();
    if (deviceDoc.exists) {
      return { success: false, isWin: false, message: "Device already participated" };
    }

    const settingsDoc = await db.collection("settings").doc("global").get();
    if (!settingsDoc.exists) {
      return { success: false, isWin: false, message: "Settings not found" };
    }

    const settings = settingsDoc.data();
    const prizes = (settings?.prizes || []) as Prize[];
    const riskConfig = (settings?.riskConfig || {}) as RiskConfig;

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const [startHour, startMinute] = riskConfig.timeSlotStart?.split(":").map(Number) || [0, 0];
    const [endHour, endMinute] = riskConfig.timeSlotEnd?.split(":").map(Number) || [24, 0];
    
    let isGoldenHour = false;
    if (riskConfig.timeReleaseEnabled) {
      const currentTotal = currentHour * 60 + currentMinute;
      const startTotal = startHour * 60 + startMinute;
      const endTotal = endHour * 60 + endMinute;
      isGoldenHour = currentTotal >= startTotal && currentTotal <= endTotal;
    }

    const evaluation = evaluateSpin({
      prizes,
      riskConfig,
      isGoldenHour,
      allowPremiumWins: true,
    });

    if (!evaluation.ok) {
      const errorResult = evaluation as { ok: false; error: string };
      return { success: false, isWin: false, message: errorResult.error };
    }

    const winningPrize = evaluation.winningPrize;
    
    if (winningPrize.currentStock <= 0) {
      return { success: false, isWin: false, message: "No stock available" };
    }

    const prizeDocRef = db.collection("prizes").doc(winningPrize.id);
    const prizeDoc = await prizeDocRef.get();
    
    if (!prizeDoc.exists) {
      return { success: false, isWin: false, message: "Prize not found" };
    }

    const currentStock = (prizeDoc.data()?.currentStock || 0);
    if (currentStock <= 0) {
      return { success: false, isWin: false, message: "Prize stock exhausted" };
    }

    batch.update(prizeDocRef, { currentStock: currentStock - 1 });

    batch.update(db.collection("invitationCodes").doc(invitationCode), {
      used: true,
      usedAt: new Date(),
    });

    batch.set(db.collection("participants").doc(phoneNumber), {
      phoneNumber,
      deviceId,
      createdAt: new Date(),
      drawId,
    });

    batch.set(db.collection("participants").doc(deviceId), {
      phoneNumber,
      deviceId,
      createdAt: new Date(),
      drawId,
    });

    const drawResult: DrawResult = {
      id: drawId,
      deviceId,
      prizeId: winningPrize.id,
      prizeLabel: winningPrize.label,
      participantName: phoneNumber,
      participantWhatsapp: phoneNumber,
      participantKtp: "",
      timestamp: new Date().toISOString(),
      isDowngraded: evaluation.isDowngraded,
      status: 'SUCCESS',
    };

    batch.set(db.collection("draws").doc(drawId), drawResult);

    await batch.commit();

    return {
      success: true,
      drawId,
      prizeId: winningPrize.id,
      isWin: winningPrize.baseProbability > 0,
      message: evaluation.isDowngraded 
        ? "Congratulations! You won a consolation prize" 
        : "Congratulations! You won!",
    };

  } catch (error) {
    console.error("Draw failed:", error);
    return { success: false, isWin: false, message: "Draw failed due to system error" };
  }
};
