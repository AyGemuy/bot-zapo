// @generated wudysoft-api — /api/ai/txt2img/ainsfxv2
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/ainsfxv2","name":"txt2img-ainsfxv2","params":["imageUrl","url"],"required":["imageUrl"],"primary":"url","image":"imageUrl","title":"Txt2img Ainsfxv2","kind":"data","resp":["result"]};

export default {
  name: "txt2img-ainsfxv2",
  aliases: ["txt2imgainsfxv2"],
  description: "Txt2img Ainsfxv2 (API ai)",
  example: "txt2img-ainsfxv2 <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
