// @generated wudysoft-api — /api/maker/sw (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/sw",
  name: "sw",
  params: ["profileImage", "mainImage", "caption", "views"],
  required: [],
  primary: null,
  image: null,
  title: "Sw"
};

export default {
  name: "sw",
  aliases: [],
  description: "Sw (API maker)",
  example: "sw",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
