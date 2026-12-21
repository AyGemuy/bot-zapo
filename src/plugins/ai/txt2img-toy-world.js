// @generated wudysoft-api — /api/ai/txt2img/toy-world (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/toy-world","name":"txt2img-toy-world","params":["action","prompt"],"required":["action"],"actions":["create","models"],"options":{"action":["create","models"]},"primary":"prompt","image":null,"title":"Txt2img Toy World"};

export default {
  name: "txt2img-toy-world",
  aliases: ["txt2imgtoyworld"],
  description: "Txt2img Toy World (API ai)",
  example: "txt2img-toy-world <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
