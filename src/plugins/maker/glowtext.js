// @generated wudysoft-api — /api/maker/glow-text
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/glow-text","name":"glowtext","params":["effect","text"],"required":[],"primary":"text","image":null,"title":"Glow Text","kind":"data","resp":["url"]};

export default {
  name: "glowtext",
  aliases: ["glow-text"],
  description: "Glow Text (API maker)",
  example: "glowtext <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
