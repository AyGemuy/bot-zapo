// @generated wudysoft-api — /api/islami/alkitab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "islami/alkitab",
  name: "alkitab",
  params: ["action"],
  required: ["action"],
  actions: ["list", "detail", "search"],
  primary: null,
  image: null,
  title: "Alkitab",
  resp: ["status", "action"]
};

export default {
  name: "alkitab",
  aliases: [],
  description: "Alkitab (API islami)",
  example: "alkitab",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
