// @generated wudysoft-api — /api/quotes/pakboy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "quotes/pakboy",
  name: "quotes-pakboy",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Pakboy",
  resp: ["quote"]
};

export default {
  name: "quotes-pakboy",
  aliases: ["quotespakboy"],
  description: "Pakboy (API quotes)",
  example: "quotes-pakboy",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
