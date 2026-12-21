// @generated wudysoft-api — /api/film/lk21
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/lk21","name":"lk21","versions":[1,2,3],"v":{"1":{"params":["action","query","url"],"required":["action"],"actions":["home","browse","genres","countries","years","search","detail","stream"],"kind":"data","resp":["status","action","result"]},"2":{"params":["action","url"],"required":["action"],"actions":["search","detail","download"],"kind":"data","resp":["status","action","result"]},"3":{"params":["action","query","url","slug"],"required":[],"actions":["search","details","download"],"kind":"data","resp":["status","code","result"]}},"params":["action","query","url","slug"],"required":[],"actions":["search","details","download"],"primary":"query","image":null,"title":"Lk21","kind":"data","resp":["status","code","result"]};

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
