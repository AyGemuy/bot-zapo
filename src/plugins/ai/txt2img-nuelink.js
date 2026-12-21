// @generated wudysoft-api — /api/ai/txt2img/nuelink
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/nuelink","name":"txt2img-nuelink","params":["prompt"],"required":[],"primary":"prompt","image":null,"title":"Txt2img Nuelink","kind":"image"};

export default {
  name: "txt2img-nuelink",
  aliases: ["txt2imgnuelink"],
  description: "Txt2img Nuelink (API ai)",
  example: "txt2img-nuelink <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
