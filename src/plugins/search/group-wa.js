// @generated wudysoft-api — /api/search/group-wa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/group-wa","name":"group-wa","versions":[1,2,3,4,5,6,7,8,9],"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Group Wa","kind":"data","resp":["total","limit","list","result_limit","group_limit","query","error"]};

export default {
  name: "group-wa",
  aliases: ["groupwa"],
  description: "Group Wa (API search) · 9 versi",
  example: "group-wa <query> --v 9",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
