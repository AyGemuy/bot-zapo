// @generated wudysoft-api — /api/tools/now-search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/now-search","name":"now-search","params":[],"required":[],"primary":null,"image":null,"title":"Now Search","resp":["error","token","detail"]};

export default {
  name: "now-search",
  aliases: ["nowsearch"],
  description: "Now Search (API tools)",
  example: "now-search",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
