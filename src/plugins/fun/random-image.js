// @generated wudysoft-api — /api/random/image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/image","name":"random-image","params":["source","sourceData","height","width"],"required":["source","sourceData"],"primary":"source","image":null,"title":"Image"};

export default {
  name: "random-image",
  aliases: ["randomimage"],
  description: "Image (API random)",
  example: "random-image <source>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
