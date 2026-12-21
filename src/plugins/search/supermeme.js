// @generated wudysoft-api — /api/search/super-meme
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/super-meme","name":"supermeme","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Super Meme","kind":"data","resp":["result","token"]};

export default {
  name: "supermeme",
  aliases: ["super-meme"],
  description: "Super Meme (API search)",
  example: "supermeme <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
