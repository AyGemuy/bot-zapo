// @generated wudysoft-api — /api/quotes/by (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/by",
  name: "by",
  params: ["type"],
  required: [],
  primary: null,
  image: null,
  title: "By",
  resp: ["quote"]
};

export default {
  name: "by",
  aliases: [],
  description: "By (API quotes)",
  example: "by",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
