// @generated wudysoft-api — /api/ai/logo-maker
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/logo-maker","name":"logo-maker","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"data","resp":["status","url","error","data"]}},"params":[],"required":[],"primary":null,"image":null,"title":"Logo Maker","kind":"data","resp":["status","url","error","data"]};

export default {
  name: "logo-maker",
  aliases: [],
  description: "Logo Maker (API ai) · 1 versi",
  example: "logo-maker --v 1",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
