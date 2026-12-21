// @generated wudysoft-api — /api/anime/kuro-gaze
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kuro-gaze","name":"kuro-gaze","params":["action","query","url","page"],"required":[],"actions":["search","details","download","schedule","ongoing"],"options":{"action":["search","details","download","schedule","ongoing"]},"primary":"query","image":null,"title":"Kuro Gaze","kind":"data","resp":["success","code","result"]};

export default {
  name: "kuro-gaze",
  aliases: ["kurogaze"],
  description: "Kuro Gaze (API anime)",
  example: "kuro-gaze <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
