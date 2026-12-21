// @generated wudysoft-api — /api/search/tubidy
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/tubidy","name":"tubidy","params":["action","query","url"],"required":[],"actions":["search","detail","random"],"options":{"action":["search","detail","random"]},"primary":"query","image":null,"title":"Tubidy","kind":"data","resp":["result"]};

export default {
  name: "tubidy",
  aliases: [],
  description: "Tubidy (API search)",
  example: "tubidy <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
