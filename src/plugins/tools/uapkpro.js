// @generated wudysoft-api — /api/apps/uapkpro (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/uapkpro",
  name: "uapkpro",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Uapkpro"
};

export default {
  name: "uapkpro",
  aliases: [],
  description: "Uapkpro (API apps)",
  example: "uapkpro <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
