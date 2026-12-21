// @generated wudysoft-api — /api/maker/captcha
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/captcha","name":"captcha","params":["text","version"],"required":["text"],"primary":"text","image":null,"title":"Captcha","kind":"image"};

export default {
  name: "captcha",
  aliases: [],
  description: "Captcha (API maker)",
  example: "captcha <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
