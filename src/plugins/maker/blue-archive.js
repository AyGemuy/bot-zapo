// @generated wudysoft-api — /api/maker/blue-archive
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/blue-archive","name":"blue-archive","versions":[1,2,3,4],"v":{"1":{"params":["text"],"required":["text"],"kind":"image"},"2":{"params":["textL","textR","x","y"],"required":[],"kind":"image"},"3":{"params":["textL","textR"],"required":[],"kind":"image"},"4":{"params":["textL","textR"],"required":[],"kind":"image"}},"params":["textL","textR"],"required":[],"primary":null,"image":null,"title":"Blue Archive","kind":"image"};

export default {
  name: "blue-archive",
  aliases: ["bluearchive"],
  description: "Blue Archive (API maker) · 4 versi",
  example: "blue-archive --v 4",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
