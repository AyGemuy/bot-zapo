// @generated wudysoft-api — /api/search/story-set
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/story-set","name":"storyset","params":["query","q"],"required":["q"],"primary":"q","image":null,"title":"Story Set","kind":"data","resp":["result"]};

export default {
  name: "storyset",
  aliases: ["story-set"],
  description: "Story Set (API search)",
  example: "storyset <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
