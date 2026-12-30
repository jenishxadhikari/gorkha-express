import express from "express";
import helmet from "helmet";
import cors from "cors"
import cookieParser from "cookie-parser"
import type { Request, Response } from "express";

import { corsOptions } from "./lib/cors.js";
import { reqLogger } from "./middlewares/req.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { AuthRouter } from "./modules/auth/auth.route.js";

const app = express();

app.use(reqLogger)
app.use(helmet())
app.use(cors(corsOptions))
app.use(cookieParser())
app.use(express.json())

app.get("/api/v1/user-service", (req: Request, res: Response) => {
  return res.status(200).json({
    message: "Hi from user service",
  });
});

app.use("/api/v1", AuthRouter)

app.use(errorMiddleware)

export default app;
