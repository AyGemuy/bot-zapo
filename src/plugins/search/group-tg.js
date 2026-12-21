// @generated wudysoft-api — /api/search/group-tg
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/group-tg","name":"group-tg","versions":[1,2,3,4,5,6],"v":{"1":{"params":["action","query","id"],"required":["action"],"actions":["search","detail"],"kind":"image","resp":["success","query","limit","detail","count","results","error","title","image","alt","type","user_count"]},"2":{"params":["query"],"required":["query"],"kind":"data","resp":["success","query","limit","count","results","error"]},"3":{"params":["query"],"required":["query"],"kind":"data","resp":["query","limit","results","error"]},"4":{"params":["query"],"required":["query"],"kind":"data","resp":["success","query","limit","count","results","error"]},"5":{"params":["action","query","id"],"required":["action"],"actions":["search","feed","recent"]},"6":{"params":["query"],"required":["query"],"kind":"data","resp":["success","query","limit","count","results"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Group Tg","kind":"data","resp":["success","query","limit","count","results"]};

export default {
  name: "group-tg",
  aliases: ["grouptg"],
  description: "Group Tg (API search) · 6 versi",
  example: "group-tg <query> --v 6",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
