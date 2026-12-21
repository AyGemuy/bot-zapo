// @generated wudysoft-api — /api/apps/gplay/search
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/gplay/search","name":"gplay-search","versions":[1,2],"v":{"1":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"2":{"params":["query"],"required":["query"],"kind":"data","resp":["status","result"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Gplay Search","kind":"data","resp":["status","result"]};

export default {
  name: "gplay-search",
  aliases: ["gplaysearch"],
  description: "Gplay Search (API apps) · 2 versi",
  example: "gplay-search <query> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
