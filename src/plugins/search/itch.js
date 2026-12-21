// @generated wudysoft-api — /api/search/itch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/itch","name":"itch","versions":[1,2],"v":{"1":{"params":["search","category","url"],"required":[]},"2":{"params":["action","query","url"],"required":[]}},"params":["action","query","url"],"required":[],"primary":"query","image":null,"title":"Itch"};

export default {
  name: "itch",
  aliases: [],
  description: "Itch (API search) · 2 versi",
  example: "itch <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
