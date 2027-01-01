// @generated wudysoft-api — /api/maker/memegen
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/memegen","name":"memegen","versions":[1,2],"params":["action","link","url","image","top","bottom","font","template","output"],"required":[],"actions":["fonts","templates","generate"],"options":{"action":["fonts","templates","generate"]},"primary":"url","image":"image","title":"Memegen","kind":"data","resp":["status","url","base64"]};

export default {
  name: "memegen",
  aliases: [],
  description: "Memegen (API maker) · 2 versi",
  example: "memegen <url> --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
