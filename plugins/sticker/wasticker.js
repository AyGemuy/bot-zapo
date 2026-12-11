// @generated wudysoft-api — /api/sticker/wasticker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sticker/wasticker",
  name: "wasticker",
  params: ["action"],
  required: ["action"],
  actions: ["search", "latest", "download", "style_list", "styles"],
  primary: null,
  image: null,
  title: "Wasticker"
};

export default {
  name: "wasticker",
  aliases: [],
  description: "Wasticker (API sticker)",
  example: "wasticker",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
