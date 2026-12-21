// @generated wudysoft-api — /api/ai/perplexity
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/perplexity","name":"perplexity","versions":[1,2],"params":["action","prompt","messages","model","temperature","stream","query"],"required":[],"actions":["chat","models"],"options":{"action":["chat","models"]},"primary":"prompt","image":null,"title":"Perplexity","kind":"text","resp":["status","code","result","models","id","query","related_queries","response"]};

export default {
  name: "perplexity",
  aliases: [],
  description: "Perplexity (API ai) · 2 versi",
  example: "perplexity <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
