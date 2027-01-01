// @generated wudysoft-api — /api/search/sticker-cloud
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/sticker-cloud","name":"search-sticker-cloud","params":["type","query","slug","page"],"required":["type"],"primary":"type","image":null,"title":"Sticker Cloud","kind":"data","resp":["success","result"]};

export default {
  name: "search-sticker-cloud",
  aliases: ["searchstickercloud"],
  description: "Sticker Cloud (API search)",
  example: "search-sticker-cloud <type>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
