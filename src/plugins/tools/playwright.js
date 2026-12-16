// @generated wudysoft-api — /api/tools/playwright (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/playwright",
  name: "playwright",
  params: ["code"],
  required: ["code"],
  primary: "code",
  image: null,
  title: "Playwright"
};

export default {
  name: "playwright",
  aliases: [],
  description: "Playwright (API tools)",
  example: "playwright <code>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
