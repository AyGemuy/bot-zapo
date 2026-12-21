// @generated wudysoft-api — /api/search/super-meme
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/super-meme","name":"super-meme","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Super Meme","kind":"data","resp":["result","token"]};

export default {
  name: "super-meme",
  aliases: ["supermeme"],
  description: "Super Meme (API search)",
  example: "super-meme <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
