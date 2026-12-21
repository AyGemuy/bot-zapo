// @generated wudysoft-api — /api/maker/ttp
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/ttp","name":"maker-ttp","versions":[1,2],"v":{"1":{"params":["text","type"],"required":["text"],"kind":"image"},"2":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Ttp","kind":"image"};

export default {
  name: "maker-ttp",
  aliases: ["makerttp"],
  description: "Ttp (API maker) · 2 versi",
  example: "maker-ttp --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
