// @generated wudysoft-api — /api/ai/dippy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dippy",
  name: "dippy",
  params: ["action"],
  required: [],
  actions: ["chat", "search"],
  primary: null,
  image: null,
  title: "Dippy"
};

export default {
  name: "dippy",
  aliases: [],
  description: "Dippy (API ai)",
  example: "dippy",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
