// @generated wudysoft-api — /api/search/ftg
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/ftg","name":"ftg","params":["action","id","platform","category","sortBy","tags"],"required":[],"actions":["games","filter","game"],"options":{"action":["games","filter","game"]},"primary":"id","image":null,"title":"Ftg","kind":"data","resp":["result"]};

export default {
  name: "ftg",
  aliases: [],
  description: "Ftg (API search)",
  example: "ftg <id>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
