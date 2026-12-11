// @generated wudysoft-api — /api/quotes/bacot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/bacot",
  name: "bacot",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Bacot",
  resp: ["quote"]
};

export default {
  name: "bacot",
  aliases: [],
  description: "Bacot (API quotes)",
  example: "bacot",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
