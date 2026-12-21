// @generated wudysoft-api — /api/maker/contact
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/contact","name":"contact","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Contact","kind":"image"};

export default {
  name: "contact",
  aliases: [],
  description: "Contact (API maker) · 1 versi",
  example: "contact --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
