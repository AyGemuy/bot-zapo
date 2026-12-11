// @generated wudysoft-api — /api/tools/seomator (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/seomator",
  name: "seomator",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Seomator"
};

export default {
  name: "seomator",
  aliases: [],
  description: "Seomator (API tools)",
  example: "seomator <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
