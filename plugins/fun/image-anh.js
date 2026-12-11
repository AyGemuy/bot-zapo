// @generated wudysoft-api — /api/random/image/anh (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/image/anh",
  name: "image-anh",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Image Anh",
  resp: [
    "success",
    "category",
    "query",
    "page",
    "totalItems",
    "contents",
    "nextPage",
    "prevPage",
    "additionalParams",
    "timestamp",
    "error"
  ]
};

export default {
  name: "image-anh",
  aliases: ["imageanh"],
  description: "Image Anh (API random)",
  example: "image-anh",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
