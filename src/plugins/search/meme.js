// @generated wudysoft-api — /api/search/meme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/meme","name":"meme","versions":[1,2],"params":["action","query","url","name"],"required":["action"],"actions":["home","kind","photo","search","detail","category"],"options":{"action":["home","kind","photo","search","detail","category"]},"primary":"query","image":null,"title":"Meme"};

export default {
  name: "meme",
  aliases: [],
  description: "Meme (API search) · 2 versi",
  example: "meme <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
