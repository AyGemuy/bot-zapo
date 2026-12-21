// @generated wudysoft-api — /api/ai/txt2img/flux-web-ui
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/flux-web-ui","name":"txt2img-fluxwebui","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Flux Web Ui","kind":"image"};

export default {
  name: "txt2img-fluxwebui",
  aliases: ["txt2imgfluxwebui","txt2img-flux-web-ui"],
  description: "Txt2img Flux Web Ui (API ai)",
  example: "txt2img-fluxwebui <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
