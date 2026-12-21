// @generated wudysoft-api — /api/ai/make-film (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/make-film","name":"makefilm","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["txt2vid","img2vid","status"],"primary":"prompt","image":"imageUrl","title":"Make Film","resp":["task_id","error"]};

export default {
  name: "makefilm",
  aliases: ["make-film"],
  description: "Make Film (API ai)",
  example: "makefilm <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
