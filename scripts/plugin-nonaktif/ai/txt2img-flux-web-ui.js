// @generated wudysoft-api — /api/ai/txt2img/flux-web-ui (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/flux-web-ui","name":"txt2img-flux-web-ui","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Flux Web Ui"};

export default {
  name: "txt2img-flux-web-ui",
  aliases: ["txt2imgfluxwebui"],
  description: "Txt2img Flux Web Ui (API ai)",
  example: "txt2img-flux-web-ui <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
