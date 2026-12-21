// @generated wudysoft-api — /api/search/font-meme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/font-meme","name":"font-meme","params":["action","query","type","text"],"required":["action"],"actions":["search","assets","generate","font_use"],"options":{"action":["search","assets","generate","font_use"]},"primary":"query","image":null,"title":"Font Meme","resp":["action"]};

export default {
  name: "font-meme",
  aliases: ["fontmeme"],
  description: "Font Meme (API search)",
  example: "font-meme <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
