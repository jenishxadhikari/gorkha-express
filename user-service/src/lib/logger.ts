import pino from "pino";

import { env } from "../config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  timestamp: pino.stdTimeFunctions.isoTime,
  base: {
    service: env.SERVICE,
    pid: process.pid,
  },
  transport: {
    targets: [
      ...(env.NODE_ENV === "development"
        ? [
            {
              target: "pino-pretty",
              options: { colorize: true },
            },
          ]
        : []),
      {
        target: "pino/file",
        options: { destination: "logs/app.log", mkdir: true },
      },
    ],
  },
});
