// @generated wudysoft-api — /api/anime/anime-kompi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-kompi","name":"animekompi","versions":[1,2],"v":{"1":{"params":["action","query","url"],"required":["action"],"actions":["search","detail","download"]},"2":{"params":["action","query","url"],"required":["action"],"actions":["home","search","detail","download"],"resp":["action"]}},"params":["action","query","url"],"required":["action"],"actions":["home","search","detail","download"],"primary":"query","image":null,"title":"Anime Kompi","resp":["action"]};

export default {
  name: "animekompi",
  aliases: ["anime-kompi"],
  description: "Anime Kompi (API anime) · 2 versi",
  example: "animekompi <query> --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
