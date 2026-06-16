import express from "express";
import cors from "cors";
import { publicRouter } from "./public";
import { adminRouter } from "./admin";

export const createApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "10mb" }));

  app.use("/api", publicRouter);
  app.use("/api/admin", adminRouter);

  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "API is running" });
  });

  return app;
};
