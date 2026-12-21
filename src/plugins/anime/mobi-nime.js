// @generated wudysoft-api — /api/anime/mobi-nime
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/mobi-nime","name":"mobi-nime","params":["action","query","id","anime_id","episode_id"],"required":["action"],"actions":["home","list","genres","search","detail","stream"],"options":{"action":["home","list","genres","search","detail","stream"]},"primary":"query","image":null,"title":"Mobi Nime","kind":"data","resp":["status","action","result"]};

export default {
  name: "mobi-nime",
  aliases: ["mobinime"],
  description: "Mobi Nime (API anime)",
  example: "mobi-nime <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
