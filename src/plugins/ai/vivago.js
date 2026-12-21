// @generated wudysoft-api — /api/ai/vivago (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vivago","name":"vivago","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","status"],"options":{"action":["img2vid","txt2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Vivago","resp":["task_id"]};

export default {
  name: "vivago",
  aliases: [],
  description: "Vivago (API ai)",
  example: "vivago <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
