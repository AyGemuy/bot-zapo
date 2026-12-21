// @generated wudysoft-api — /api/fun/jago-kata
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"fun/jago-kata","name":"jago-kata","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Jago Kata","kind":"image","resp":["images","quotes"]};

export default {
  name: "jago-kata",
  aliases: ["jagokata"],
  description: "Jago Kata (API fun)",
  example: "jago-kata <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
