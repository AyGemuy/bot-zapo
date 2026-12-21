// @generated wudysoft-api — /api/maker/fansign
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/fansign","name":"fansign","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Fansign","kind":"image"};

export default {
  name: "fansign",
  aliases: [],
  description: "Fansign (API maker) · 1 versi",
  example: "fansign --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
