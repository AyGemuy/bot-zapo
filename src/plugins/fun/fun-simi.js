// @generated wudysoft-api — /api/fun/simi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"fun/simi","name":"fun-simi","versions":[1,2],"v":{"1":{"params":["text"],"required":["text"]},"2":{"params":["text","lang"],"required":["text"]}},"params":["text","lang"],"required":["text"],"primary":"text","image":null,"title":"Simi"};

export default {
  name: "fun-simi",
  aliases: ["funsimi"],
  description: "Simi (API fun) · 2 versi",
  example: "fun-simi <text> --v 2",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
