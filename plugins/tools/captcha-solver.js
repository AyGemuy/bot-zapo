// @generated wudysoft-api — /api/tools/captcha-solver (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/captcha-solver",
  name: "captcha-solver",
  params: ["url", "sitekey"],
  required: ["url", "sitekey"],
  primary: "url",
  image: null,
  title: "Captcha Solver",
  resp: ["token", "status", "loop", "provider"]
};

export default {
  name: "captcha-solver",
  aliases: ["captchasolver"],
  description: "Captcha Solver (API tools)",
  example: "captcha-solver <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
