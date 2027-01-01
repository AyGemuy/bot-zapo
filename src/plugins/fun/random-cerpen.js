// @generated wudysoft-api — /api/random/cerpen
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/cerpen","name":"random-cerpen","versions":[1,2,3],"params":["type"],"required":[],"primary":null,"image":null,"title":"Cerpen","kind":"data","resp":["status","msg","result","error","token","refreshToken","count","query"]};

export default {
  name: "random-cerpen",
  aliases: ["randomcerpen"],
  description: "Cerpen (API random) · 3 versi",
  example: "random-cerpen --v 3",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
