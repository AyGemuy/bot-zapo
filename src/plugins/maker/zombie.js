// @generated wudysoft-api — /api/maker/zombie
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/zombie","name":"zombie","versions":[1,2],"v":{"1":{"params":["imageUrl"],"required":["imageUrl"]},"2":{"params":["imageUrl"],"required":["imageUrl"],"kind":"image"}},"params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Zombie","kind":"image"};

export default {
  name: "zombie",
  aliases: [],
  description: "Zombie (API maker) · 2 versi",
  example: "zombie --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
