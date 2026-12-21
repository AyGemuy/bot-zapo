// @generated wudysoft-api — /api/download/rednote
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/rednote","name":"rednote","versions":[1,2,3,4],"v":{"1":{"params":["url"],"required":["url"],"kind":"text","resp":["success","message","error"]},"2":{"params":["url"],"required":["url"],"resp":["error"]},"3":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"4":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Rednote","kind":"data","resp":["result"]};

export default {
  name: "rednote",
  aliases: [],
  description: "Rednote (API download) · 4 versi",
  example: "rednote <url> --v 4",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
