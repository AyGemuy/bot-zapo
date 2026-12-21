// @generated wudysoft-api — /api/ai/perplexity (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/perplexity","name":"perplexity","versions":[1,2],"v":{"1":{"params":["action","prompt","messages","model","temperature","stream"],"required":[],"actions":["chat","models"],"kind":"data","resp":["status","code","result","models"]},"2":{"params":["query"],"required":["query"],"kind":"text","resp":["id","query","related_queries","response"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Perplexity","kind":"text","resp":["id","query","related_queries","response"]};

export default {
  name: "perplexity",
  aliases: [],
  description: "Perplexity (API ai) · 2 versi",
  example: "perplexity <query> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
