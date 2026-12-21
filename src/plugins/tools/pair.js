// @generated wudysoft-api — /api/tools/pair (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/pair","name":"pair","versions":[1],"v":{"1":{"params":["number"],"required":["number"]}},"params":["number"],"required":["number"],"primary":"number","image":null,"title":"Pair"};

export default {
  name: "pair",
  aliases: [],
  description: "Pair (API tools) · 1 versi",
  example: "pair <number> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
