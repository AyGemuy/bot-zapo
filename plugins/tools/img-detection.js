// @generated wudysoft-api — /api/tools/img-detection (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/img-detection",
  name: "img-detection",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Img Detection"
};

export default {
  name: "img-detection",
  aliases: ["imgdetection"],
  description: "Img Detection (API tools)",
  example: "img-detection",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
