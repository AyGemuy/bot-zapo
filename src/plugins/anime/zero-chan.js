// @generated wudysoft-api — /api/anime/zero-chan
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/zero-chan","name":"zero-chan","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Zero Chan","kind":"data","resp":["query","carousel","results","total","limit"]};

export default {
  name: "zero-chan",
  aliases: ["zerochan"],
  description: "Zero Chan (API anime)",
  example: "zero-chan <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
