// @generated wudysoft-api — /api/nsfw/image/nsfwhub (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/image/nsfwhub",
  name: "image-nsfwhub",
  params: ["type"],
  required: ["type"],
  primary: "type",
  image: null,
  title: "Image Nsfwhub"
};

export default {
  name: "image-nsfwhub",
  aliases: ["imagensfwhub"],
  description: "Image Nsfwhub (API nsfw)",
  example: "image-nsfwhub <type>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
