// @generated wudysoft-api — /api/tools/fancy-text
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/fancy-text","name":"fancy-text","params":["version","text","type","action"],"required":[],"actions":["list","search"],"options":{"action":["list","search"]},"primary":"text","image":null,"title":"Fancy Text","kind":"data","resp":["result"]};

export default {
  name: "fancy-text",
  aliases: ["fancytext"],
  description: "Fancy Text (API tools)",
  example: "fancy-text <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
