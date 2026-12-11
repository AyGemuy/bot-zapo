// @generated wudysoft-api — /api/ai/mentor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mentor",
  name: "mentor",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Mentor",
  resp: ["success", "error"]
};

export default {
  name: "mentor",
  aliases: [],
  description: "Mentor (API ai)",
  example: "mentor",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
