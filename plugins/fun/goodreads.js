// @generated wudysoft-api — /api/quotes/goodreads (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/goodreads",
  name: "goodreads",
  params: ["page"],
  required: [],
  primary: null,
  image: null,
  title: "Goodreads"
};

export default {
  name: "goodreads",
  aliases: [],
  description: "Goodreads (API quotes)",
  example: "goodreads",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
