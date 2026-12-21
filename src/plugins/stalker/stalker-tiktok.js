// @generated wudysoft-api — /api/stalker/tiktok
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/tiktok","name":"stalker-tiktok","versions":[1,2,3,4,5,6,7,8,9],"v":{"1":{"params":["username"],"required":["username"],"kind":"data","resp":["result"]},"2":{"params":["username"],"required":["username"],"kind":"data","resp":["result"]},"3":{"params":["username"],"required":["username"]},"4":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"5":{"params":["username"],"required":["username"]},"6":{"params":["username"],"required":["username"]},"7":{"params":["username"],"required":["username"]},"8":{"params":["username"],"required":["username"],"kind":"text","resp":["profile","followingList","error","message"]},"9":{"params":["username"],"required":["username"],"kind":"data","resp":["status","result"]}},"params":["username"],"required":["username"],"primary":"username","image":null,"title":"Tiktok","kind":"data","resp":["status","result"]};

export default {
  name: "stalker-tiktok",
  aliases: ["stalkertiktok"],
  description: "Tiktok (API stalker) · 9 versi",
  example: "stalker-tiktok <username> --v 9",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
