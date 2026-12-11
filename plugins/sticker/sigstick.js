// @generated wudysoft-api — /api/sticker/sigstick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sticker/sigstick",
  name: "sigstick",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Sigstick"
};

export default {
  name: "sigstick",
  aliases: [],
  description: "Sigstick (API sticker)",
  example: "sigstick <query>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
