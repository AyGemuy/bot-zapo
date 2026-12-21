// @generated wudysoft-api — /api/search/tools
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/tools","name":"search-tools","params":["action","query","url","device","type","input","code","model","voice"],"required":["action"],"actions":["ssweb","speech","webpage","code","blacbox","SimSimi","rangkum","detectText","elevenlabs","detectLang","elevenModel","soundText"],"options":{"action":["ssweb","speech","webpage","code","blacbox","SimSimi","rangkum","detectText","elevenlabs","detectLang","elevenModel","soundText"]},"primary":"query","image":null,"title":"Tools","kind":"data","resp":["success","results"]};

export default {
  name: "search-tools",
  aliases: ["searchtools"],
  description: "Tools (API search)",
  example: "search-tools <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
