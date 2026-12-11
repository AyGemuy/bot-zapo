// @generated wudysoft-api — /api/quotes/ilham (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/ilham",
  name: "ilham",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ilham",
  resp: ["quote"]
};

export default {
  name: "ilham",
  aliases: [],
  description: "Ilham (API quotes)",
  example: "ilham",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
