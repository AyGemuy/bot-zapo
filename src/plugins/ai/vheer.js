// @generated wudysoft-api — /api/ai/vheer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vheer","name":"vheer","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["txt2img","img2img","img2vid","status"],"options":{"action":["txt2img","img2img","img2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Vheer"};

export default {
  name: "vheer",
  aliases: [],
  description: "Vheer (API ai)",
  example: "vheer <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
