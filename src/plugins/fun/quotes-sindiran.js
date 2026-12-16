// @generated wudysoft-api — /api/quotes/sindiran (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/sindiran",
  name: "quotes-sindiran",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Sindiran",
  resp: ["quote"]
};

export default {
  name: "quotes-sindiran",
  aliases: ["quotessindiran"],
  description: "Sindiran (API quotes)",
  example: "quotes-sindiran",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
