// @generated wudysoft-api — /api/ai/pixnova
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixnova","name":"ai-pixnova","versions":[1,2],"params":["prompt","action","imageUrl"],"required":[],"actions":["txt2img","img2img","expression"],"options":{"action":["txt2img","img2img","expression"]},"primary":"prompt","image":"imageUrl","title":"Pixnova","kind":"data","resp":["success","result","data","error"]};

export default {
  name: "ai-pixnova",
  aliases: ["aipixnova"],
  description: "Pixnova (API ai) · 2 versi",
  example: "ai-pixnova <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
