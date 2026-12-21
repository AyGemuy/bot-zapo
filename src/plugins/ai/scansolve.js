// @generated wudysoft-api — /api/ai/scan-solve (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/scan-solve","name":"scansolve","params":[],"required":[],"primary":null,"image":null,"title":"Scan Solve","resp":["success","error"]};

export default {
  name: "scansolve",
  aliases: ["scan-solve"],
  description: "Scan Solve (API ai)",
  example: "scansolve",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
