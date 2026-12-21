// @generated wudysoft-api — /api/ai/iask (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/iask","name":"iask","versions":[0,1,3,4],"v":{"0":{"params":["prompt"],"required":["prompt"]},"1":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"3":{"params":["query"],"required":["query"]},"4":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Iask"};

export default {
  name: "iask",
  aliases: [],
  description: "Iask (API ai) · 4 versi",
  example: "iask <prompt> --v 4",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
