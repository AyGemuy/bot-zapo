// @generated wudysoft-api — /api/maker/price (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/price",
  name: "price",
  params: ["title", "text", "usd", "button"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Price"
};

export default {
  name: "price",
  aliases: [],
  description: "Price (API maker)",
  example: "price <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
