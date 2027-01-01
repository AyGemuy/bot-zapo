// @generated wudysoft-api — /api/ai/music/audiox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music/audiox","name":"music-audiox","params":["action","prompt","duration","voice","responseFormat"],"required":["action"],"actions":["text-to-music","sound-effects","text-to-audio","rewrite-mmaudio","text-to-speech","get-user-audios"],"options":{"action":["text-to-music","sound-effects","text-to-audio","rewrite-mmaudio","text-to-speech","get-user-audios"]},"primary":"prompt","image":null,"title":"Music Audiox"};

export default {
  name: "music-audiox",
  aliases: ["musicaudiox"],
  description: "Music Audiox (API ai)",
  example: "music-audiox <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
