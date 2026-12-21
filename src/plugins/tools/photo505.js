// @generated wudysoft-api — /api/tools/photo505 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/photo505","name":"photo505","params":["action","imageUrl"],"required":[],"actions":["create","style"],"options":{"action":["create","style"]},"primary":null,"image":"imageUrl","title":"Photo505"};

export default {
  name: "photo505",
  aliases: [],
  description: "Photo505 (API tools)",
  example: "photo505",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
