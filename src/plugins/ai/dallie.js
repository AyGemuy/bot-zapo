// @generated wudysoft-api — /api/ai/dallie (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dallie",
  name: "dallie",
  params: ["mode"],
  required: [],
  primary: null,
  image: null,
  title: "Dallie"
};

export default {
  name: "dallie",
  aliases: [],
  description: "Dallie (API ai)",
  example: "dallie",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
