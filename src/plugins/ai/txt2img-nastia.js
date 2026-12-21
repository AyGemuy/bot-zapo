// @generated wudysoft-api — /api/ai/txt2img/nastia
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/nastia","name":"txt2img-nastia","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Nastia","kind":"image"};

export default {
  name: "txt2img-nastia",
  aliases: ["txt2imgnastia"],
  description: "Txt2img Nastia (API ai)",
  example: "txt2img-nastia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
