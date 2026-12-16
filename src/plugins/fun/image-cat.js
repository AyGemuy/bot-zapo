// @generated wudysoft-api — /api/random/image/cat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/image/cat",
  name: "image-cat",
  params: ["text", "size", "color", "type", "width", "filter"],
  required: [],
  primary: "text",
  image: null,
  title: "Image Cat"
};

export default {
  name: "image-cat",
  aliases: ["imagecat"],
  description: "Image Cat (API random)",
  example: "image-cat <text>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
