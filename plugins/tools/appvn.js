// @generated wudysoft-api — /api/apps/appvn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/appvn",
  name: "appvn",
  params: ["action", "query", "url", "latestVersion", "sopcastId", "package_name", "version_code"],
  required: [],
  primary: "query",
  image: null,
  title: "Appvn"
};

export default {
  name: "appvn",
  aliases: [],
  description: "Appvn (API apps)",
  example: "appvn <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
