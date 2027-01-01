// @generated wudysoft-api — /api/tools/beauty-js (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/beauty-js","name":"beauty-js","params":["url","filetype"],"required":["url"],"primary":"url","image":null,"title":"Beauty Js"};

export default {
  name: "beauty-js",
  aliases: [],
  description: "Beauty Js (API tools)",
  example: "beauty-js <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
