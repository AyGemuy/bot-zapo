// @generated wudysoft-api — /api/tools/audio/audio-enhancer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/audio/audio-enhancer","name":"audio-audio-enhancer","params":["audioUrl"],"required":["audioUrl"],"primary":"audioUrl","image":null,"title":"Audio Audio Enhancer"};

export default {
  name: "audio-audio-enhancer",
  aliases: ["audioaudioenhancer"],
  description: "Audio Audio Enhancer (API tools)",
  example: "audio-audio-enhancer <audioUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
