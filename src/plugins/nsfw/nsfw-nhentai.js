// @generated wudysoft-api — /api/nsfw/nhentai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/nhentai","name":"nsfw-nhentai","params":["action","tag_id","query","id"],"required":["action"],"actions":["cdn","config","zones","galleries","popular","tagged","random","search","detail","related","comments","tags"],"options":{"action":["cdn","config","zones","galleries","popular","tagged","random","search","detail","related","comments","tags"]},"primary":"query","image":null,"title":"Nhentai","kind":"data","resp":["status","action","result"]};

export default {
  name: "nsfw-nhentai",
  aliases: ["nsfwnhentai"],
  description: "Nhentai (API nsfw)",
  example: "nsfw-nhentai <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
