// @generated wudysoft-api — /api/film/pine-drama (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/pine-drama","name":"pine-drama","versions":[1,2],"params":["action","count","language","region","app_language"],"required":["action"],"actions":["home","landing","browse","categories","search","suggest","details","episodes","stream","videos","stream_collection"],"options":{"action":["home","landing","browse","categories","search","suggest","details","episodes","stream","videos","stream_collection"]},"primary":null,"image":null,"title":"Pine Drama","resp":["action","status","value"]};

export default {
  name: "pine-drama",
  aliases: ["pinedrama"],
  description: "Pine Drama (API film) · 2 versi",
  example: "pine-drama --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
