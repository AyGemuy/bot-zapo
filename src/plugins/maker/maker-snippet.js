// @generated wudysoft-api — /api/maker/snippet
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/snippet","name":"maker-snippet","versions":[1,2,3,4,5],"v":{"1":{"params":["code","title"],"required":["code"],"kind":"image"},"2":{"params":["code","title","theme","language","darkMode","background"],"required":["code"],"kind":"image"},"3":{"params":["code","theme"],"required":["code"],"kind":"image"},"4":{"params":["code","colors","font","lang","bg"],"required":["code"],"kind":"image"},"5":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Snippet","kind":"image"};

export default {
  name: "maker-snippet",
  aliases: ["makersnippet"],
  description: "Snippet (API maker) · 5 versi",
  example: "maker-snippet --v 5",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
