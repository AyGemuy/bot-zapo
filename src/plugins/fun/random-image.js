// @generated wudysoft-api — /api/random/image
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/image","name":"random-image","params":["source","height","width","sourceData"],"required":["source","sourceData"],"primary":"source","image":null,"title":"Image","kind":"image"};

export default {
  name: "random-image",
  aliases: ["randomimage"],
  description: "Image (API random)",
  example: "random-image <source>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
