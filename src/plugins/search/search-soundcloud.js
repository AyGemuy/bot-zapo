// @generated wudysoft-api — /api/search/soundcloud (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/soundcloud","name":"search-soundcloud","versions":[1,2],"v":{"1":{"params":["action","query","url"],"required":["action"],"actions":["search","detail"]},"2":{"params":["q"],"required":[]}},"params":["q"],"required":[],"primary":"q","image":null,"title":"Soundcloud"};

export default {
  name: "search-soundcloud",
  aliases: ["searchsoundcloud"],
  description: "Soundcloud (API search) · 2 versi",
  example: "search-soundcloud <q> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
