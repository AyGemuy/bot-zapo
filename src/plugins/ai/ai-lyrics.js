// @generated wudysoft-api — /api/ai/lyrics (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lyrics","name":"ai-lyrics","versions":[1,2,3,4],"v":{"1":{"params":["prompt"],"required":["prompt"]},"2":{"params":["prompt"],"required":["prompt"]},"3":{"params":[],"required":[]},"4":{"params":["action","lyric","idea"],"required":["action"],"actions":["random","improve","to_lyric","idea"]}},"params":["action","lyric","idea"],"required":["action"],"actions":["random","improve","to_lyric","idea"],"primary":null,"image":null,"title":"Lyrics"};

export default {
  name: "ai-lyrics",
  aliases: ["ailyrics"],
  description: "Lyrics (API ai) · 4 versi",
  example: "ai-lyrics --v 4",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
