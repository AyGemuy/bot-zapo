// @generated wudysoft-api — /api/search/send-the-song
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/send-the-song","name":"send-the-song","params":["name","page","limit"],"required":["name"],"primary":"name","image":null,"title":"Send The Song","kind":"text","resp":["status","message","data","total","page","limit","offset"]};

export default {
  name: "send-the-song",
  aliases: ["sendthesong"],
  description: "Send The Song (API search)",
  example: "send-the-song <name>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
