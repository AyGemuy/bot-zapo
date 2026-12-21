// @generated wudysoft-api — /api/ai/scan-solve (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/scan-solve","name":"scan-solve","params":[],"required":[],"primary":null,"image":null,"title":"Scan Solve","resp":["success","error"]};

export default {
  name: "scan-solve",
  aliases: ["scansolve"],
  description: "Scan Solve (API ai)",
  example: "scan-solve",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
