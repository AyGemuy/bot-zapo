// @generated wudysoft-api — /api/anime/oploverz
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/oploverz","name":"oploverz","versions":[1],"v":{"1":{"params":["action","query","url"],"required":[],"actions":["search","ongoing","complete","episode","random","download","gen"],"kind":"data","resp":["success","results"]}},"params":["action","query","url"],"required":[],"actions":["search","ongoing","complete","episode","random","download","gen"],"primary":"query","image":null,"title":"Oploverz","kind":"data","resp":["success","results"]};

export default {
  name: "oploverz",
  aliases: [],
  description: "Oploverz (API anime) · 1 versi",
  example: "oploverz <query> --v 1",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
