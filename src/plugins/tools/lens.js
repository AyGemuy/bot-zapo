// @generated wudysoft-api — /api/tools/lens (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/lens","name":"lens","params":["imgUrl"],"required":[],"primary":null,"image":null,"title":"Lens"};

export default {
  name: "lens",
  aliases: [],
  description: "Lens (API tools)",
  example: "lens",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
