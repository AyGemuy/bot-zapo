// @generated wudysoft-api — /api/film/asian-load
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/asian-load","name":"asian-load","params":["action","query","url"],"required":[],"actions":["search","detail","episode","download"],"options":{"action":["search","detail","episode","download"]},"primary":"query","image":null,"title":"Asian Load","kind":"data","resp":["result"]};

export default {
  name: "asian-load",
  aliases: ["asianload"],
  description: "Asian Load (API film)",
  example: "asian-load <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
