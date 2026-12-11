// @generated wudysoft-api — /api/other/artikata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "other/artikata",
  name: "other-artikata",
  params: ["text"],
  required: [],
  primary: "text",
  image: null,
  title: "Artikata"
};

export default {
  name: "other-artikata",
  aliases: ["otherartikata"],
  description: "Artikata (API other)",
  example: "other-artikata <text>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
