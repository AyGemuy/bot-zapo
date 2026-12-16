// @generated wudysoft-api — /api/info/hari-libur (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/hari-libur",
  name: "hari-libur",
  versions: [1, 2, 3, 4, 5],
  params: ["year"],
  required: [],
  primary: null,
  image: null,
  title: "Hari Libur"
};

export default {
  name: "hari-libur",
  aliases: ["harilibur"],
  description: "Hari Libur (API info) · 5 versi",
  example: "hari-libur --v 5",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
