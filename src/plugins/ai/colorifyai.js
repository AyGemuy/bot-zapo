// @generated wudysoft-api — /api/ai/colorifyai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/colorifyai",
  name: "colorifyai",
  params: ["type"],
  required: ["type"],
  primary: "type",
  image: null,
  title: "Colorifyai"
};

export default {
  name: "colorifyai",
  aliases: [],
  description: "Colorifyai (API ai)",
  example: "colorifyai <type>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
