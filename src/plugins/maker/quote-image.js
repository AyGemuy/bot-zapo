// @generated wudysoft-api — /api/maker/quote-image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/quote-image",
  name: "quote-image",
  params: ["quote"],
  required: ["quote"],
  primary: "quote",
  image: null,
  title: "Quote Image"
};

export default {
  name: "quote-image",
  aliases: ["quoteimage"],
  description: "Quote Image (API maker)",
  example: "quote-image <quote>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
