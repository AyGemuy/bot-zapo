// @generated wudysoft-api — /api/ai/free-beat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/free-beat","name":"free-beat","params":[],"required":[],"primary":null,"image":null,"title":"Free Beat","kind":"data","resp":["status","result","state"]};

export default {
  name: "free-beat",
  aliases: ["freebeat"],
  description: "Free Beat (API ai)",
  example: "free-beat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
