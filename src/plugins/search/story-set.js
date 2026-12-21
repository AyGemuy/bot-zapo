// @generated wudysoft-api — /api/search/story-set
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/story-set","name":"story-set","params":["q","query"],"required":["q"],"primary":"q","image":null,"title":"Story Set","kind":"data","resp":["result"]};

export default {
  name: "story-set",
  aliases: ["storyset"],
  description: "Story Set (API search)",
  example: "story-set <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
