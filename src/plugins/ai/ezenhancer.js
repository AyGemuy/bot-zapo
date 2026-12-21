// @generated wudysoft-api — /api/ai/ez-enhancer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ez-enhancer","name":"ezenhancer","params":[],"required":[],"primary":null,"image":null,"title":"Ez Enhancer","kind":"text","resp":["status","result","error_type","message","available_modes","mode","attempts","job_id"]};

export default {
  name: "ezenhancer",
  aliases: ["ez-enhancer"],
  description: "Ez Enhancer (API ai)",
  example: "ezenhancer",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
