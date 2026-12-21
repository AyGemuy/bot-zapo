// @generated wudysoft-api — /api/ai/lumi-pixa
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lumi-pixa","name":"lumi-pixa","params":[],"required":[],"primary":null,"image":null,"title":"Lumi Pixa","kind":"data","resp":["status","action","result"]};

export default {
  name: "lumi-pixa",
  aliases: ["lumipixa"],
  description: "Lumi Pixa (API ai)",
  example: "lumi-pixa",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
