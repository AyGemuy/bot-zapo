// @generated wudysoft-api — /api/search/story-wa
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/story-wa","name":"story-wa","versions":[1,2],"params":["action","query","cat","id","slug"],"required":["action"],"actions":["search","by_cats","cats","music","status","status_cats","download","vids"],"options":{"action":["search","by_cats","cats","music","status","status_cats","download","vids"]},"primary":"query","image":null,"title":"Story Wa","kind":"data","resp":["success","result"]};

export default {
  name: "story-wa",
  aliases: ["storywa"],
  description: "Story Wa (API search) · 2 versi",
  example: "story-wa <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
