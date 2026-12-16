// @generated wudysoft-api — /api/tools/url2zip (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/url2zip",
  name: "url2zip",
  params: ["url"],
  required: [],
  primary: "url",
  image: null,
  title: "Url2zip"
};

export default {
  name: "url2zip",
  aliases: [],
  description: "Url2zip (API tools)",
  example: "url2zip <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
