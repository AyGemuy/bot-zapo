// @generated wudysoft-api — /api/ai/codeconvert (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/codeconvert",
  name: "codeconvert",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Codeconvert"
};

export default {
  name: "codeconvert",
  aliases: [],
  description: "Codeconvert (API ai)",
  example: "codeconvert",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
