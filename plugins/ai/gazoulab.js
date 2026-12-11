// @generated wudysoft-api — /api/ai/gazoulab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gazoulab",
  name: "gazoulab",
  params: ["action"],
  required: ["action"],
  actions: ["replace_bg", "remove_bg", "upscale"],
  primary: null,
  image: null,
  title: "Gazoulab"
};

export default {
  name: "gazoulab",
  aliases: [],
  description: "Gazoulab (API ai)",
  example: "gazoulab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
