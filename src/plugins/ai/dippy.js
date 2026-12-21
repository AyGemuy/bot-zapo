// @generated wudysoft-api — /api/ai/dippy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dippy","name":"dippy","params":["action","prompt","query"],"required":[],"actions":["chat","search"],"primary":"prompt","image":null,"title":"Dippy"};

export default {
  name: "dippy",
  aliases: [],
  description: "Dippy (API ai)",
  example: "dippy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
