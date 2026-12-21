// @generated wudysoft-api — /api/search/dongeng (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/dongeng","name":"dongeng","versions":[1,2],"v":{"1":{"params":["action","query"],"required":[]},"2":{"params":["action","url"],"required":[],"kind":"data","resp":["total","posts","title","author","storyContent"]}},"params":["action","url"],"required":[],"primary":"url","image":null,"title":"Dongeng","kind":"data","resp":["total","posts","title","author","storyContent"]};

export default {
  name: "dongeng",
  aliases: [],
  description: "Dongeng (API search) · 2 versi",
  example: "dongeng <url> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
