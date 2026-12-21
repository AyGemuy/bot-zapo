// @generated wudysoft-api — /api/fun/cerpen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"fun/cerpen","name":"fun-cerpen","versions":[1],"v":{"1":{"params":["action","id","nid","q"],"required":["action"],"actions":["category","category_posts","recent","detail","comments","search","video"]}},"params":["action","id","nid","q"],"required":["action"],"actions":["category","category_posts","recent","detail","comments","search","video"],"primary":"q","image":null,"title":"Cerpen"};

export default {
  name: "fun-cerpen",
  aliases: ["funcerpen"],
  description: "Cerpen (API fun) · 1 versi",
  example: "fun-cerpen <q> --v 1",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
