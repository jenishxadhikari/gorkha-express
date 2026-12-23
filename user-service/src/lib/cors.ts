import { CorsOptions } from "cors";

import { env } from "../config/env.js";

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    if (env.ALLOWED_ORIGIN.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("CORS not allowed."), false);
  },
};
