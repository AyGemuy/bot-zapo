// @generated wudysoft-api — /api/ai/lumi-pixa
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lumi-pixa","name":"lumipixa","params":[],"required":[],"primary":null,"image":null,"title":"Lumi Pixa","kind":"data","resp":["status","action","result"]};

export default {
  name: "lumipixa",
  aliases: ["lumi-pixa"],
  description: "Lumi Pixa (API ai)",
  example: "lumipixa",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
