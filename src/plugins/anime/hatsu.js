// @generated wudysoft-api — /api/anime/hatsu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/hatsu","name":"hatsu","params":["action","q"],"required":["action"],"actions":["home","featured","new","updated","project","genres","quick_search","search","catalog","genre","detail","chapters","chapter"],"options":{"action":["home","featured","new","updated","project","genres","quick_search","search","catalog","genre","detail","chapters","chapter"]},"primary":"q","image":null,"title":"Hatsu","resp":["action"]};

export default {
  name: "hatsu",
  aliases: [],
  description: "Hatsu (API anime)",
  example: "hatsu <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
