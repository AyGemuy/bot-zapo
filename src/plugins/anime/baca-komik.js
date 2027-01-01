// @generated wudysoft-api — /api/anime/baca-komik (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/baca-komik","name":"baca-komik","versions":[1,2,3,4],"params":["action","query","url","mangaId","title","author","genre","id"],"required":[],"actions":["home","search","detail","download","chapter"],"options":{"action":["home","search","detail","download","chapter"]},"primary":"query","image":null,"title":"Baca Komik","resp":["status","action"]};

export default {
  name: "baca-komik",
  aliases: [],
  description: "Baca Komik (API anime) · 4 versi",
  example: "baca-komik <query> --v 4",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
