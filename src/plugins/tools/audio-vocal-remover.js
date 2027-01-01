// @generated wudysoft-api — /api/tools/audio/vocal-remover (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/audio/vocal-remover","name":"audio-vocal-remover","params":["audioUrl"],"required":["audioUrl"],"primary":"audioUrl","image":null,"title":"Audio Vocal Remover"};

export default {
  name: "audio-vocal-remover",
  aliases: ["audiovocalremover"],
  description: "Audio Vocal Remover (API tools)",
  example: "audio-vocal-remover <audioUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
