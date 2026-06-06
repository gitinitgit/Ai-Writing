import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./auth/auth.routes";
import authE2ERouter from "./auth/e2e.routes";
import { requireAuth } from "./auth/auth.middleware";

// Role-based routers
import supportRouter from "./support/support.routes";
import lettersRouter from "./letters/letters.routes";
import applicationsRouter from "./applications/applications.routes";
import academicsRouter from "./academics/academics.routes";
import adaptiveRouter from "./adaptive/adaptive.routes";

async function main() {
  dotenv.config();

  const app = express();

  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, "");
  const origins = [frontendUrl, "http://localhost:5173"].filter(Boolean) as string[];

  app.use(
    cors({
      origin: origins,
      credentials: true,
    }),
  );

  app.use(express.json());
  app.use(cookieParser());

  app.use((req, res, next) => {
    const log = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}\n`;
    console.log(log);
    try {
      require("fs").appendFileSync("server.log", log);
    } catch (e) {}
    next();
  });

  app.get("/status", (req, res) => {
    res.json({
      ok: true,
      status: "UP",
    });
  });

  app.use("/auth", authRouter);
  app.use("/auth", authE2ERouter);

  // API Routes — each role gets its own router
  const apiRouter = express.Router();
  apiRouter.use(requireAuth);

  // Role-specific endpoints
  apiRouter.use("/support", supportRouter);         // POST /api/support/run
  apiRouter.use("/letters", lettersRouter);          // POST /api/letters/run
  apiRouter.use("/applications", applicationsRouter); // POST /api/applications/run
  apiRouter.use("/academics", academicsRouter);      // POST /api/academics/run
  apiRouter.use("/compose", adaptiveRouter);         // POST /api/compose/run

  app.use("/api", apiRouter);

  const port = Number(process.env.PORT || 5000);

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log(`Routes: /api/support, /api/letters, /api/applications, /api/academics, /api/compose`);
  });
}

main().catch((err) => {
  console.error("Server error occured");
  process.exit(1);
});
