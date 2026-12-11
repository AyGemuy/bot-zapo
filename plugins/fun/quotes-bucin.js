// @generated wudysoft-api — /api/quotes/bucin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/bucin",
  name: "quotes-bucin",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Bucin",
  resp: ["quote"]
};

export default {
  name: "quotes-bucin",
  aliases: ["quotesbucin"],
  description: "Bucin (API quotes)",
  example: "quotes-bucin",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
