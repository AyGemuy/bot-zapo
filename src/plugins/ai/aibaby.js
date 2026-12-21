// @generated wudysoft-api — /api/ai/aibaby
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aibaby","name":"aibaby","params":["fatherImageUrl","motherImageUrl","gender","ayah","ibu"],"required":["fatherImageUrl","motherImageUrl"],"primary":"fatherImageUrl","image":null,"title":"Aibaby","kind":"image","resp":["imageUrl"]};

export default {
  name: "aibaby",
  aliases: [],
  description: "Aibaby (API ai)",
  example: "aibaby <fatherImageUrl>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
