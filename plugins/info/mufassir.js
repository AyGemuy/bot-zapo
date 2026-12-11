// @generated wudysoft-api — /api/islami/mufassir (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "islami/mufassir",
  name: "mufassir",
  params: ["kitabId", "page"],
  required: ["kitabId"],
  primary: "kitabId",
  image: null,
  title: "Mufassir"
};

export default {
  name: "mufassir",
  aliases: [],
  description: "Mufassir (API islami)",
  example: "mufassir <kitabId>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
