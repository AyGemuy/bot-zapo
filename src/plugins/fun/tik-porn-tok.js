// @generated wudysoft-api — /api/random/tik-porn-tok
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/tik-porn-tok","name":"tik-porn-tok","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Tik Porn Tok","kind":"data","resp":["success","data"]};

export default {
  name: "tik-porn-tok",
  aliases: ["tikporntok"],
  description: "Tik Porn Tok (API random)",
  example: "tik-porn-tok",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
