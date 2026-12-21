// @generated wudysoft-api — /api/ai/txt2img/toy-world (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/toy-world","name":"txt2img-toyworld","params":["action","prompt"],"required":["action"],"actions":["create","models"],"primary":"prompt","image":null,"title":"Txt2img Toy World"};

export default {
  name: "txt2img-toyworld",
  aliases: ["txt2imgtoyworld","txt2img-toy-world"],
  description: "Txt2img Toy World (API ai)",
  example: "txt2img-toyworld <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
