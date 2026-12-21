// @generated wudysoft-api — /api/maker/kalender
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/kalender","name":"maker-kalender","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Kalender","kind":"image"};

export default {
  name: "maker-kalender",
  aliases: ["makerkalender"],
  description: "Kalender (API maker) · 1 versi",
  example: "maker-kalender --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
