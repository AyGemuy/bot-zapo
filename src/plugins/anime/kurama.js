// @generated wudysoft-api — /api/anime/kurama (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kurama","name":"kurama","versions":[1],"v":{"1":{"params":["action","host","query","url"],"required":["action"],"actions":["home","schedule","ongoing","finished","movie","search","detail","download"]}},"params":["action","host","query","url"],"required":["action"],"actions":["home","schedule","ongoing","finished","movie","search","detail","download"],"primary":"query","image":null,"title":"Kurama"};

export default {
  name: "kurama",
  aliases: [],
  description: "Kurama (API anime) · 1 versi",
  example: "kurama <query> --v 1",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
