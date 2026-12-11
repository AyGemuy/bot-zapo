// @generated wudysoft-api — /api/ai/styleme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/styleme",
  name: "styleme",
  params: ["action"],
  required: ["action"],
  actions: [
    "categories",
    "home",
    "product_search",
    "category_product",
    "product_detail",
    "products",
    "generate"
  ],
  primary: null,
  image: null,
  title: "Styleme"
};

export default {
  name: "styleme",
  aliases: [],
  description: "Styleme (API ai)",
  example: "styleme",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
