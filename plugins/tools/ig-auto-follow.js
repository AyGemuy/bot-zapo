// @generated wudysoft-api — /api/tools/ig/auto-follow (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ig/auto-follow",
  name: "ig-auto-follow",
  params: ["jumlah_followers", "user_id", "username"],
  required: ["jumlah_followers", "user_id", "username"],
  primary: "jumlah_followers",
  image: null,
  title: "Ig Auto Follow"
};

export default {
  name: "ig-auto-follow",
  aliases: ["igautofollow"],
  description: "Ig Auto Follow (API tools)",
  example: "ig-auto-follow <jumlah_followers>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
