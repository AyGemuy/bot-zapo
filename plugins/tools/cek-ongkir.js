// @generated wudysoft-api — /api/tools/cek-ongkir (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/cek-ongkir",
  name: "cek-ongkir",
  versions: [1, 2],
  params: ["action"],
  required: [],
  actions: ["area", "check", "city", "region"],
  primary: null,
  image: null,
  title: "Cek Ongkir"
};

export default {
  name: "cek-ongkir",
  aliases: ["cekongkir"],
  description: "Cek Ongkir (API tools) · 2 versi",
  example: "cek-ongkir --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
