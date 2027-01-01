// @generated wudysoft-api — /api/anime/yomi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/yomi","name":"yomi","params":["action","q"],"required":["action"],"actions":["search","browse","top","seasonal","detail","episodes","most_watched","filler","comments","ratings","notices","id_map","skip_times","stream_servers"],"options":{"action":["search","browse","top","seasonal","detail","episodes","most_watched","filler","comments","ratings","notices","id_map","skip_times","stream_servers"]},"primary":"q","image":null,"title":"Yomi","resp":["action"]};

export default {
  name: "yomi",
  aliases: [],
  description: "Yomi (API anime)",
  example: "yomi <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
