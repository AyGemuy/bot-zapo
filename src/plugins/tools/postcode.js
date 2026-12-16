// @generated wudysoft-api — /api/tools/postcode (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/postcode",
  name: "postcode",
  params: ["lat", "lon"],
  required: [],
  primary: null,
  image: null,
  title: "Postcode"
};

export default {
  name: "postcode",
  aliases: [],
  description: "Postcode (API tools)",
  example: "postcode",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
