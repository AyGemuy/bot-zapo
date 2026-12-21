// @generated wudysoft-api — /api/search/ccmixter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/ccmixter","name":"ccmixter","params":["action"],"required":["action"],"actions":["search","download"],"options":{"action":["search","download"]},"method":"get","primary":null,"image":null,"title":"Ccmixter"};

export default {
  name: "ccmixter",
  aliases: [],
  description: "Ccmixter (API search)",
  example: "ccmixter",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
