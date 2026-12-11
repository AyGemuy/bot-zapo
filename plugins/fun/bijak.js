// @generated wudysoft-api — /api/quotes/bijak (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/bijak",
  name: "bijak",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Bijak",
  resp: ["quote"]
};

export default {
  name: "bijak",
  aliases: [],
  description: "Bijak (API quotes)",
  example: "bijak",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
