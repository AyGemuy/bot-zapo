// @generated wudysoft-api — /api/tools/helixs (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/helixs","name":"helixs","params":["text","url","data","toolId","tool"],"required":["tool"],"primary":"tool","image":null,"title":"Helixs"};

export default {
  name: "helixs",
  aliases: [],
  description: "Helixs (API tools)",
  example: "helixs <tool>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
