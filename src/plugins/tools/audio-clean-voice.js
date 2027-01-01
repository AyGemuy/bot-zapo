// @generated wudysoft-api — /api/tools/audio/clean-voice (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/audio/clean-voice","name":"audio-clean-voice","params":["audioUrl"],"required":["audioUrl"],"primary":"audioUrl","image":null,"title":"Audio Clean Voice"};

export default {
  name: "audio-clean-voice",
  aliases: ["audiocleanvoice"],
  description: "Audio Clean Voice (API tools)",
  example: "audio-clean-voice <audioUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
