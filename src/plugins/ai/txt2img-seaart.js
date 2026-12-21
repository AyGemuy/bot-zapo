// @generated wudysoft-api — /api/ai/txt2img/seaart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/seaart","name":"txt2img-seaart","params":["action","prompt"],"required":["action"],"actions":["generate","models"],"options":{"action":["generate","models"]},"primary":"prompt","image":null,"title":"Txt2img Seaart"};

export default {
  name: "txt2img-seaart",
  aliases: ["txt2imgseaart"],
  description: "Txt2img Seaart (API ai)",
  example: "txt2img-seaart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
