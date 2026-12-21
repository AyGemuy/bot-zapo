// @generated wudysoft-api — /api/maker/fake
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/fake","name":"fake","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Fake","kind":"image"};

export default {
  name: "fake",
  aliases: [],
  description: "Fake (API maker) · 1 versi",
  example: "fake --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
