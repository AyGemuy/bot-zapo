// @generated wudysoft-api — /api/ai/eqing
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/eqing","name":"eqing","params":["model","temperature","top_p","presence_penalty","frequency_penalty","chat_token","captchaToken","prompt","stream","system","id","temp","top","presence","frequency","token","captcha"],"required":[],"primary":"prompt","image":null,"title":"Eqing","kind":"data","resp":["result"]};

export default {
  name: "eqing",
  aliases: [],
  description: "Eqing (API ai)",
  example: "eqing <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
