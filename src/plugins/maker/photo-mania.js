// @generated wudysoft-api — /api/maker/photo-mania
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/photo-mania","name":"photo-mania","params":["effectIndex","imageUrl"],"required":[],"primary":null,"image":"imageUrl","title":"Photo Mania","kind":"data","resp":["result"]};

export default {
  name: "photo-mania",
  aliases: ["photomania"],
  description: "Photo Mania (API maker)",
  example: "photo-mania",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
