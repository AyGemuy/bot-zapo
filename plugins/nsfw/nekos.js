// @generated wudysoft-api — /api/nsfw/nekos (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/nekos",
  name: "nekos",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Nekos"
};

export default {
  name: "nekos",
  aliases: [],
  description: "Nekos (API nsfw)",
  example: "nekos",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
