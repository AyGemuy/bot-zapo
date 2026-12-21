// @generated wudysoft-api — /api/ai/fun-fun (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/fun-fun","name":"fun-fun","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["txt2img","img2img","status"],"options":{"action":["txt2img","img2img","status"]},"primary":"prompt","image":"imageUrl","title":"Fun Fun","resp":["task_id"]};

export default {
  name: "fun-fun",
  aliases: ["funfun"],
  description: "Fun Fun (API ai)",
  example: "fun-fun <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
