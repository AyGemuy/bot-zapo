// @generated wudysoft-api — /api/tools/now-search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/now-search","name":"nowsearch","params":[],"required":[],"primary":null,"image":null,"title":"Now Search","resp":["error","token","detail"]};

export default {
  name: "nowsearch",
  aliases: ["now-search"],
  description: "Now Search (API tools)",
  example: "nowsearch",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
