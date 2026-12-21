// @generated wudysoft-api — /api/search/mlbb (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/mlbb","name":"search-mlbb","versions":[1,2],"v":{"1":{"params":["query"],"required":["query"],"kind":"text","resp":["status","title","breadcrumbs","intro","build_variants","items","emblem","battle_spell","skills","author","error","message"]},"2":{"params":["action","name","id","role"],"required":["action"],"actions":["all","by_name","by_id","by_role"]}},"params":["action","name","id","role"],"required":["action"],"actions":["all","by_name","by_id","by_role"],"primary":"id","image":null,"title":"Mlbb"};

export default {
  name: "search-mlbb",
  aliases: ["searchmlbb","mlbb"],
  description: "Mlbb (API search) · 2 versi",
  example: "search-mlbb <id> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
