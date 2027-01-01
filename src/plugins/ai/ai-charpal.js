// @generated wudysoft-api — /api/ai/charpal
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/charpal","name":"ai-charpal","params":[],"required":[],"primary":null,"image":null,"title":"Charpal","kind":"data","resp":["status","result"]};

export default {
  name: "ai-charpal",
  aliases: ["aicharpal"],
  description: "Charpal (API ai)",
  example: "ai-charpal",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
