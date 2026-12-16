// @generated wudysoft-api — /api/ai/pixcraft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixcraft",
  name: "pixcraft",
  params: ["action"],
  required: ["action"],
  actions: ["models", "generate"],
  primary: null,
  image: null,
  title: "Pixcraft",
  resp: ["status", "action"]
};

export default {
  name: "pixcraft",
  aliases: [],
  description: "Pixcraft (API ai)",
  example: "pixcraft",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
