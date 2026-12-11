// @generated wudysoft-api — /api/tools/styletext (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/styletext",
  name: "styletext",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Styletext"
};

export default {
  name: "styletext",
  aliases: [],
  description: "Styletext (API tools)",
  example: "styletext <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
