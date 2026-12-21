// @generated wudysoft-api — /api/anime/kuro-gaze
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kuro-gaze","name":"kurogaze","params":["action","query","url","page"],"required":[],"actions":["search","details","download","schedule","ongoing"],"primary":"query","image":null,"title":"Kuro Gaze","kind":"data","resp":["success","code","result"]};

export default {
  name: "kurogaze",
  aliases: ["kuro-gaze"],
  description: "Kuro Gaze (API anime)",
  example: "kurogaze <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
