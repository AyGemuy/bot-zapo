// @generated wudysoft-api — /api/search/mcpe
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/mcpe","name":"mcpe","params":["action","page","id","query","max"],"required":[],"actions":["list","download","search"],"options":{"action":["list","download","search"]},"primary":"query","image":null,"title":"Mcpe","kind":"text","resp":["error","message","url","version","size","success","result"]};

export default {
  name: "mcpe",
  aliases: [],
  description: "Mcpe (API search)",
  example: "mcpe <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
