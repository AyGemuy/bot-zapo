// @generated wudysoft-api — /api/maker/quotly
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/quotly","name":"quotly","versions":[1,2],"v":{"1":{"params":[],"required":[]},"2":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Quotly","kind":"image"};

export default {
  name: "quotly",
  aliases: [],
  description: "Quotly (API maker) · 2 versi",
  example: "quotly --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
