// @generated wudysoft-api — /api/ai/artvibe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/artvibe",
  name: "artvibe",
  params: ["action"],
  required: ["action"],
  actions: [
    "cfg",
    "config",
    "rec",
    "recommend",
    "tr",
    "translate",
    "sug",
    "suggestion",
    "gen",
    "generate"
  ],
  primary: null,
  image: null,
  title: "Artvibe"
};

export default {
  name: "artvibe",
  aliases: [],
  description: "Artvibe (API ai)",
  example: "artvibe",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
