// @generated wudysoft-api — /api/maker/brand
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/brand","name":"brand","params":["id","text"],"required":[],"primary":"text","image":null,"title":"Brand","kind":"image"};

export default {
  name: "brand",
  aliases: [],
  description: "Brand (API maker)",
  example: "brand <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
