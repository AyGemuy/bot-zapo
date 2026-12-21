// @generated wudysoft-api — /api/game/susun-kata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/susun-kata","name":"susunkata","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Susun Kata"};

export default {
  name: "susunkata",
  aliases: ["susun-kata"],
  description: "Susun Kata (API game)",
  example: "susunkata",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
