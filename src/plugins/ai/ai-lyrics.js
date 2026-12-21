// @generated wudysoft-api — /api/ai/lyrics (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lyrics","name":"ai-lyrics","versions":[1,2,3,4],"params":["prompt","action","lyric","idea"],"required":[],"actions":["random","improve","to_lyric","idea"],"options":{"action":["random","improve","to_lyric","idea"]},"primary":"prompt","image":null,"title":"Lyrics"};

export default {
  name: "ai-lyrics",
  aliases: ["ailyrics"],
  description: "Lyrics (API ai) · 4 versi",
  example: "ai-lyrics <prompt> --v 4",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
