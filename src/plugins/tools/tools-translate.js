// @generated wudysoft-api — /api/tools/translate
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/translate","name":"tools-translate","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13],"params":["text","source","action","sourceLang","targetLang"],"required":[],"primary":"text","image":null,"title":"Translate","kind":"text","resp":["success","result","message","status","data","error","original","translation","source","langs","dictionary","original_text"]};

export default {
  name: "tools-translate",
  aliases: ["toolstranslate"],
  description: "Translate (API tools) · 13 versi",
  example: "tools-translate <text> --v 13",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
