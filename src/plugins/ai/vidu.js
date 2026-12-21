// @generated wudysoft-api — /api/ai/vidu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vidu","name":"vidu","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","character2vid","status"],"options":{"action":["img2vid","txt2vid","character2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Vidu","resp":["task_id"]};

export default {
  name: "vidu",
  aliases: [],
  description: "Vidu (API ai)",
  example: "vidu <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
