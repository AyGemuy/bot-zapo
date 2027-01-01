// @generated wudysoft-api — /api/ai/music/sound-verse (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music/sound-verse","name":"music-sound-verse","params":["action","prompt","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":"prompt","image":null,"title":"Music Sound Verse","resp":["success","task_id","error","status","audioData","albumArt"]};

export default {
  name: "music-sound-verse",
  aliases: ["musicsoundverse"],
  description: "Music Sound Verse (API ai)",
  example: "music-sound-verse <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
