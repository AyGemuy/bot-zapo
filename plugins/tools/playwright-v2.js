// @generated wudysoft-api — /api/tools/playwright-v2 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/playwright-v2",
  name: "playwright-v2",
  params: ["code"],
  required: ["code"],
  primary: "code",
  image: null,
  title: "Playwright V2",
  resp: ["error"]
};

export default {
  name: "playwright-v2",
  aliases: ["playwrightv2"],
  description: "Playwright V2 (API tools)",
  example: "playwright-v2 <code>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
