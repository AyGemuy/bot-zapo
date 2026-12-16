// @generated wudysoft-api — /api/maker/brand (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/brand",
  name: "brand",
  params: ["id", "text"],
  required: [],
  primary: "text",
  image: null,
  title: "Brand"
};

export default {
  name: "brand",
  aliases: [],
  description: "Brand (API maker)",
  example: "brand <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
