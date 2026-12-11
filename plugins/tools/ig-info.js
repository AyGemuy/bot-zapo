// @generated wudysoft-api — /api/tools/ig/info (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ig/info",
  name: "ig-info",
  params: ["username"],
  required: ["username"],
  primary: "username",
  image: null,
  title: "Ig Info"
};

export default {
  name: "ig-info",
  aliases: ["iginfo"],
  description: "Ig Info (API tools)",
  example: "ig-info <username>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
