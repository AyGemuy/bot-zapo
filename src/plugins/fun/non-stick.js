// @generated wudysoft-api — /api/sound/non-stick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/non-stick","name":"non-stick","params":[],"required":[],"primary":null,"image":null,"title":"Non Stick"};

export default {
  name: "non-stick",
  aliases: ["nonstick"],
  description: "Non Stick (API sound)",
  example: "non-stick",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
