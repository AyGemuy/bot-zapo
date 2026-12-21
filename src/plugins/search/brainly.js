// @generated wudysoft-api — /api/search/brainly
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/brainly","name":"brainly","versions":[1,2],"v":{"1":{"params":["query"],"required":["query"]},"2":{"params":["query","limit"],"required":[],"kind":"data","resp":["status","total","result"]}},"params":["query","limit"],"required":[],"primary":"query","image":null,"title":"Brainly","kind":"data","resp":["status","total","result"]};

export default {
  name: "brainly",
  aliases: [],
  description: "Brainly (API search) · 2 versi",
  example: "brainly <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
