// @generated wudysoft-api — /api/maker/fansign/bahlil (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/fansign/bahlil",
  name: "fansign-bahlil",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Fansign Bahlil"
};

export default {
  name: "fansign-bahlil",
  aliases: ["fansignbahlil"],
  description: "Fansign Bahlil (API maker)",
  example: "fansign-bahlil <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
