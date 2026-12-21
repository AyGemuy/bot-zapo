// @generated wudysoft-api — /api/film/pine-drama (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/pine-drama","name":"pinedrama","versions":[1,2],"v":{"1":{"params":["action","language","region","app_language"],"required":["action"],"actions":["home","landing","browse","categories","search","suggest","details","episodes","stream","videos","stream_collection"],"resp":["action"]},"2":{"params":["action","q","slug"],"required":["action"],"resp":["status","action","value"]}},"params":["action","q","slug"],"required":["action"],"primary":"q","image":null,"title":"Pine Drama","resp":["status","action","value"]};

export default {
  name: "pinedrama",
  aliases: ["pine-drama"],
  description: "Pine Drama (API film) · 2 versi",
  example: "pinedrama <q> --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
