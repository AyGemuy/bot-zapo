// @generated wudysoft-api — /api/ai/shotai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/shotai",
  name: "shotai",
  params: ["action"],
  required: ["action"],
  actions: [
    "register",
    "login",
    "txt2img",
    "img2img",
    "txt2vid",
    "img2vid",
    "list_key",
    "del_key",
    "status",
    "list_models"
  ],
  primary: null,
  image: null,
  title: "Shotai"
};

export default {
  name: "shotai",
  aliases: [],
  description: "Shotai (API ai)",
  example: "shotai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
