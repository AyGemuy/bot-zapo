// @generated wudysoft-api — /api/maker/photo-mania
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/photo-mania","name":"photomania","params":["effectIndex","trim","imageUrl"],"required":[],"primary":null,"image":"imageUrl","title":"Photo Mania","kind":"data","resp":["result"]};

export default {
  name: "photomania",
  aliases: ["photo-mania"],
  description: "Photo Mania (API maker)",
  example: "photomania",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
