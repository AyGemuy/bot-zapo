// @generated wudysoft-api — /api/search/code
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/code","name":"search-code","versions":[1,2,3],"params":["query","q","p","per_page","lan","src","loc","loc2","callback","format"],"required":[],"primary":"query","image":null,"title":"Code","kind":"data","resp":["status","total","results","result"]};

export default {
  name: "search-code",
  aliases: [],
  description: "Code (API search) · 3 versi",
  example: "search-code <query> --v 3",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
