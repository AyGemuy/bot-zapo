// @generated wudysoft-api — /api/fun/vlipsy
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"fun/vlipsy","name":"fun-vlipsy","params":["action","query","url","slug"],"required":["action"],"actions":["home","categories","category","search","detail"],"options":{"action":["home","categories","category","search","detail"]},"primary":"query","image":null,"title":"Vlipsy","kind":"data","resp":["status","action","result"]};

export default {
  name: "fun-vlipsy",
  aliases: ["funvlipsy"],
  description: "Vlipsy (API fun)",
  example: "fun-vlipsy <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
