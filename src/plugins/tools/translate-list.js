// @generated wudysoft-api — /api/tools/translate/list (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/translate/list","name":"translate-list","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Translate List","resp":["success","languages"]};

export default {
  name: "translate-list",
  aliases: ["translatelist"],
  description: "Translate List (API tools)",
  example: "translate-list",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
