// @generated wudysoft-api — /api/film/asian-load
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/asian-load","name":"asianload","params":["action","query","url"],"required":[],"actions":["search","detail","episode","download"],"primary":"query","image":null,"title":"Asian Load","kind":"data","resp":["result"]};

export default {
  name: "asianload",
  aliases: ["asian-load"],
  description: "Asian Load (API film)",
  example: "asianload <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
