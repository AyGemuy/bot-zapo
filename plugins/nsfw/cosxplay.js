// @generated wudysoft-api — /api/nsfw/cosxplay (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/cosxplay",
  name: "cosxplay",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Cosxplay"
};

export default {
  name: "cosxplay",
  aliases: [],
  description: "Cosxplay (API nsfw)",
  example: "cosxplay",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
