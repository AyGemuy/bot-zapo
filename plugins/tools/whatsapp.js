// @generated wudysoft-api — /api/tools/whatsapp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/whatsapp",
  name: "whatsapp",
  params: ["tool"],
  required: ["tool"],
  primary: "tool",
  image: null,
  title: "Whatsapp"
};

export default {
  name: "whatsapp",
  aliases: [],
  description: "Whatsapp (API tools)",
  example: "whatsapp <tool>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
