// @generated wudysoft-api — /api/fun/bigo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"fun/bigo","name":"bigo","params":["action","type","id","slugId"],"required":["action"],"actions":["games","rankings","live","stalk","regions","blogTags","posts","userStudio","gifts","blogList"],"options":{"action":["games","rankings","live","stalk","regions","blogTags","posts","userStudio","gifts","blogList"]},"primary":"id","image":null,"title":"Bigo","kind":"text","resp":["status","result","message"]};

export default {
  name: "bigo",
  aliases: [],
  description: "Bigo (API fun)",
  example: "bigo <id>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
