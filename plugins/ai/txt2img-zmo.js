// @generated wudysoft-api — /api/ai/txt2img/zmo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/zmo",
  name: "txt2img-zmo",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Zmo",
  resp: ["error", "availableCategories", "availableStyles", "usedCategory", "usedStyle", "taskId"]
};

export default {
  name: "txt2img-zmo",
  aliases: ["txt2imgzmo"],
  description: "Txt2img Zmo (API ai)",
  example: "txt2img-zmo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
