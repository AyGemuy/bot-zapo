// @generated wudysoft-api — /api/film/lk21
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/lk21","name":"lk21","versions":[1,2,3],"params":["action","query","url","slug"],"required":[],"actions":["home","browse","genres","countries","years","search","detail","stream","download","details"],"options":{"action":["home","browse","genres","countries","years","search","detail","stream","download","details"]},"primary":"query","image":null,"title":"Lk21","kind":"data","resp":["status","action","result"]};

export default {
  name: "lk21",
  aliases: [],
  description: "Lk21 (API film) · 3 versi",
  example: "lk21 <query> --v 3",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
