// @generated wudysoft-api — /api/maker/captcha (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/captcha",
  name: "captcha",
  params: ["text", "version"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Captcha"
};

export default {
  name: "captcha",
  aliases: [],
  description: "Captcha (API maker)",
  example: "captcha <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
