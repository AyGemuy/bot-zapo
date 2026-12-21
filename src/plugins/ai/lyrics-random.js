// @generated wudysoft-api — /api/ai/lyrics/random (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lyrics/random","name":"lyrics-random","versions":[1,2],"v":{"1":{"params":[],"required":[],"method":"get"},"2":{"params":[],"required":[]}},"params":[],"required":[],"primary":null,"image":null,"title":"Lyrics Random"};

export default {
  name: "lyrics-random",
  aliases: ["lyricsrandom"],
  description: "Lyrics Random (API ai) · 2 versi",
  example: "lyrics-random --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
