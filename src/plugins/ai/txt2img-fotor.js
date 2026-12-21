// @generated wudysoft-api — /api/ai/txt2img/fotor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/fotor","name":"txt2img-fotor","params":["action","prompt"],"required":[],"actions":["create","style"],"options":{"action":["create","style"]},"primary":"prompt","image":null,"title":"Txt2img Fotor"};

export default {
  name: "txt2img-fotor",
  aliases: ["txt2imgfotor"],
  description: "Txt2img Fotor (API ai)",
  example: "txt2img-fotor <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
