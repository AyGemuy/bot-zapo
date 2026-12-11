// @generated wudysoft-api — /api/tools/makestickers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/makestickers",
  name: "makestickers",
  params: ["action"],
  required: [],
  actions: ["search", "detail", "create"],
  primary: null,
  image: null,
  title: "Makestickers"
};

export default {
  name: "makestickers",
  aliases: [],
  description: "Makestickers (API tools)",
  example: "makestickers",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
