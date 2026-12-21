// @generated wudysoft-api — /api/maker/photo-funia
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/photo-funia","name":"photo-funia","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Photo Funia","kind":"data","resp":["results"]};

export default {
  name: "photo-funia",
  aliases: ["photofunia"],
  description: "Photo Funia (API maker)",
  example: "photo-funia",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
