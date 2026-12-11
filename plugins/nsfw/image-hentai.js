// @generated wudysoft-api — /api/nsfw/image/hentai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/image/hentai",
  name: "image-hentai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Image Hentai"
};

export default {
  name: "image-hentai",
  aliases: ["imagehentai"],
  description: "Image Hentai (API nsfw)",
  example: "image-hentai",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
