// @generated wudysoft-api — /api/anime/kuso-nime
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kuso-nime","name":"kusonime","params":["query","url"],"required":[],"primary":"query","image":null,"title":"Kuso Nime","kind":"data","resp":["result"]};

export default {
  name: "kusonime",
  aliases: ["kuso-nime"],
  description: "Kuso Nime (API anime)",
  example: "kusonime <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
