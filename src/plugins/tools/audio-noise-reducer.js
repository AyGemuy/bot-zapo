// @generated wudysoft-api — /api/tools/audio/noise-reducer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/audio/noise-reducer","name":"audio-noise-reducer","params":["audioUrl"],"required":["audioUrl"],"primary":"audioUrl","image":null,"title":"Audio Noise Reducer"};

export default {
  name: "audio-noise-reducer",
  aliases: ["audionoisereducer"],
  description: "Audio Noise Reducer (API tools)",
  example: "audio-noise-reducer <audioUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
