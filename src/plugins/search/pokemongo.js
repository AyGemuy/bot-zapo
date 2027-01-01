// @generated wudysoft-api — /api/search/pokemongo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/pokemongo","name":"pokemongo","params":["action","q"],"required":["action"],"actions":["search","detail","moves","raid","shadow","eggs","research","events","weather","type","counters","generation","legendary","mega","costume","item","evolution","top"],"options":{"action":["search","detail","moves","raid","shadow","eggs","research","events","weather","type","counters","generation","legendary","mega","costume","item","evolution","top"]},"primary":"q","image":null,"title":"Pokemongo","resp":["action"]};

export default {
  name: "pokemongo",
  aliases: [],
  description: "Pokemongo (API search)",
  example: "pokemongo <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
