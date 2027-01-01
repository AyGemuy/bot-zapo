// @generated wudysoft-api — /api/search/efootball (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/efootball","name":"efootball","params":["action","q"],"required":["action"],"actions":["home","search","detail","latest","random","packs","manager","compare","top","club","nationality","league","skill","style","updates","authentic"],"options":{"action":["home","search","detail","latest","random","packs","manager","compare","top","club","nationality","league","skill","style","updates","authentic"]},"primary":"q","image":null,"title":"Efootball","resp":["action"]};

export default {
  name: "efootball",
  aliases: [],
  description: "Efootball (API search)",
  example: "efootball <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
