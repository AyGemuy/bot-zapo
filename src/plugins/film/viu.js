// @generated wudysoft-api — /api/film/viu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/viu","name":"viu","params":["action","category_id","keyword","product_id","series_id","ccs_product_id"],"required":["action"],"actions":["env","config","home","live","categories","series","search","predict","detail","episodes","play"],"options":{"action":["env","config","home","live","categories","series","search","predict","detail","episodes","play"]},"primary":null,"image":null,"title":"Viu"};

export default {
  name: "viu",
  aliases: [],
  description: "Viu (API film)",
  example: "viu",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
