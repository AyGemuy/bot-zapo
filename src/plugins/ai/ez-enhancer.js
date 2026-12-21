// @generated wudysoft-api — /api/ai/ez-enhancer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ez-enhancer","name":"ez-enhancer","params":[],"required":[],"primary":null,"image":null,"title":"Ez Enhancer","kind":"text","resp":["status","result","error_type","message","available_modes","mode","attempts","job_id"]};

export default {
  name: "ez-enhancer",
  aliases: ["ezenhancer"],
  description: "Ez Enhancer (API ai)",
  example: "ez-enhancer",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
