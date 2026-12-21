// @generated wudysoft-api — /api/ai/dataplazma (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dataplazma","name":"dataplazma","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Dataplazma","resp":["status","action"]};

export default {
  name: "dataplazma",
  aliases: [],
  description: "Dataplazma (API ai)",
  example: "dataplazma <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
