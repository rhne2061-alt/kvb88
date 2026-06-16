import { Router } from "express";
import { getFirestoreInstance } from "../firebaseAdmin";
import { generateAdminToken, validateAdminPin, verifyAdminToken } from "../services/adminSession";
import type { AdminLoginRequest, UpdateStockRequest } from "../../src/api/contracts";

export const adminRouter = Router();

const authenticateAdmin = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const token = authHeader.slice(7);
  const session = verifyAdminToken(token);
  
  if (!session) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }

  req.adminSession = session;
  next();
};

adminRouter.post("/login", async (req, res) => {
  try {
    const request: AdminLoginRequest = req.body;
    
    if (!request.pin) {
      return res.status(400).json({ success: false, message: "PIN required" });
    }

    if (!validateAdminPin(request.pin)) {
      return res.status(401).json({ success: false, message: "Invalid PIN" });
    }

    const token = generateAdminToken();
    res.json({ success: true, token });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

adminRouter.post("/stock", authenticateAdmin, async (req, res) => {
  try {
    const request: UpdateStockRequest = req.body;
    
    if (!request.prizeId || request.delta === undefined) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const db = getFirestoreInstance();
    const prizeDocRef = db.collection("prizes").doc(request.prizeId);
    const prizeDoc = await prizeDocRef.get();
    
    if (!prizeDoc.exists) {
      return res.status(404).json({ success: false, message: "Prize not found" });
    }

    const currentStock = (prizeDoc.data()?.currentStock || 0);
    const newStock = currentStock + request.delta;
    
    if (newStock < 0) {
      return res.status(400).json({ success: false, message: "Stock cannot be negative" });
    }

    await prizeDocRef.update({ currentStock: newStock });

    res.json({ success: true, newStock });
  } catch (error) {
    console.error("Update stock error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

adminRouter.get("/draws", authenticateAdmin, async (req, res) => {
  try {
    const db = getFirestoreInstance();
    const snapshot = await db.collection("draws").orderBy("timestamp", "desc").get();
    
    const draws = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ success: true, draws });
  } catch (error) {
    console.error("Get draws error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

adminRouter.get("/health", (req, res) => {
  res.json({ success: true, message: "Admin API is running" });
});
