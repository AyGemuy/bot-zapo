// @generated wudysoft-api — /api/game/family-100 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/family-100","name":"family-100","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Family 100"};

export default {
  name: "family-100",
  aliases: [],
  description: "Family 100 (API game)",
  example: "family-100",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
