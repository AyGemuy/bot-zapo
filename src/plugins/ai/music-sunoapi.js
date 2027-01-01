// @generated wudysoft-api — /api/ai/music/sunoapi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music/sunoapi","name":"music-sunoapi","params":["action","prompt","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":"prompt","image":null,"title":"Music Sunoapi","kind":"text","resp":["task_id","message"]};

export default {
  name: "music-sunoapi",
  aliases: ["musicsunoapi"],
  description: "Music Sunoapi (API ai)",
  example: "music-sunoapi <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
