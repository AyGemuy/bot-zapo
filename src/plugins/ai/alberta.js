// @generated wudysoft-api — /api/ai/alberta (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/alberta",
  name: "alberta",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Alberta"
};

export default {
  name: "alberta",
  aliases: [],
  description: "Alberta (API ai)",
  example: "alberta",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
