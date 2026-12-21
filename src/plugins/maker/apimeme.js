// @generated wudysoft-api — /api/maker/apimeme
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/apimeme","name":"apimeme","params":["id","top","bottom"],"required":["id"],"primary":"id","image":null,"title":"Apimeme","kind":"image"};

export default {
  name: "apimeme",
  aliases: [],
  description: "Apimeme (API maker)",
  example: "apimeme <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
