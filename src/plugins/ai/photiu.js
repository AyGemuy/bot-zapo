// @generated wudysoft-api — /api/ai/photiu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/photiu",
  name: "photiu",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Photiu"
};

export default {
  name: "photiu",
  aliases: [],
  description: "Photiu (API ai)",
  example: "photiu",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
