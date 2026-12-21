// @generated wudysoft-api — /api/maker/photo-funia
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/photo-funia","name":"photofunia","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Photo Funia","kind":"data","resp":["results"]};

export default {
  name: "photofunia",
  aliases: ["photo-funia"],
  description: "Photo Funia (API maker)",
  example: "photofunia",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
