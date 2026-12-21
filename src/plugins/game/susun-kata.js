// @generated wudysoft-api — /api/game/susun-kata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/susun-kata","name":"susun-kata","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Susun Kata"};

export default {
  name: "susun-kata",
  aliases: ["susunkata"],
  description: "Susun Kata (API game)",
  example: "susun-kata",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
