// @generated wudysoft-api — /api/search/idyllic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/idyllic",
  name: "idyllic",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Idyllic"
};

export default {
  name: "idyllic",
  aliases: [],
  description: "Idyllic (API search)",
  example: "idyllic <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
