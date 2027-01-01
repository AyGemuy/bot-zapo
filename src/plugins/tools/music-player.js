// @generated wudysoft-api — /api/tools/music-player (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/music-player","name":"music-player","params":["action","q","raw"],"required":["action"],"actions":["search","lyrics","artist","album","chart","preview","free","download","audioinfo","trim","convert","eq"],"options":{"action":["search","lyrics","artist","album","chart","preview","free","download","audioinfo","trim","convert","eq"]},"primary":"q","image":null,"title":"Music Player","resp":["action"]};

export default {
  name: "music-player",
  aliases: ["musicplayer"],
  description: "Music Player (API tools)",
  example: "music-player <q>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
