// @generated wudysoft-api — /api/film/fizzo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/fizzo","name":"fizzo","params":["action","q","count","lang","region","format","raw","book_id","id"],"required":["action"],"actions":["home","trending","suggest","search","detail","read","read_items"],"options":{"action":["home","trending","suggest","search","detail","read","read_items"]},"primary":"q","image":null,"title":"Fizzo","resp":["action"]};

export default {
  name: "fizzo",
  aliases: [],
  description: "Fizzo (API film)",
  example: "fizzo <q>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
