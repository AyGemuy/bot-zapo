// @generated wudysoft-api — /api/tools/ms-translate (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/ms-translate","name":"ms-translate","params":["action","text","from","to","raw"],"required":["action"],"actions":["translate","detect","lookup","transliterate","spellcheck","suggestions","tts","languages","web_languages"],"options":{"action":["translate","detect","lookup","transliterate","spellcheck","suggestions","tts","languages","web_languages"]},"primary":"text","image":null,"title":"Ms Translate","resp":["action"]};

export default {
  name: "ms-translate",
  aliases: ["mstranslate"],
  description: "Ms Translate (API tools)",
  example: "ms-translate <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
