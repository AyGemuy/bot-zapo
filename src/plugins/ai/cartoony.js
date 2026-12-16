// @generated wudysoft-api — /api/ai/cartoony (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cartoony",
  name: "cartoony",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "styles"],
  primary: null,
  image: null,
  title: "Cartoony"
};

export default {
  name: "cartoony",
  aliases: [],
  description: "Cartoony (API ai)",
  example: "cartoony",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
