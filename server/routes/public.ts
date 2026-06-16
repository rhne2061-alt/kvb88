import { Router } from "express";
import { getFirestoreInstance } from "../firebaseAdmin";
import { performDraw } from "../services/performDraw";
import type { DrawRequest, GetConfigResponse } from "../../src/api/contracts";

export const publicRouter = Router();

publicRouter.post("/draw", async (req, res) => {
  try {
    const request: DrawRequest = req.body;
    
    if (!request.invitationCode || !request.phoneNumber || !request.deviceId) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const result = await performDraw({
      invitationCode: request.invitationCode,
      phoneNumber: request.phoneNumber,
      deviceId: request.deviceId,
    });

    res.json(result);
  } catch (error) {
    console.error("Draw error:", error);
    res.status(500).json({ success: false, isWin: false, message: "Internal server error" });
  }
});

publicRouter.get("/config", async (req, res) => {
  try {
    const db = getFirestoreInstance();
    const settingsDoc = await db.collection("settings").doc("global").get();
    
    if (!settingsDoc.exists) {
      return res.status(404).json({ success: false, error: "Settings not found" });
    }

    const settings = settingsDoc.data();
    const response: GetConfigResponse = {
      success: true,
      prizes: settings?.prizes || [],
      riskConfig: settings?.riskConfig || {},
    };

    res.json(response);
  } catch (error) {
    console.error("Get config error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});
