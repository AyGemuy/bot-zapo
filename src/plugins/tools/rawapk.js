// @generated wudysoft-api — /api/apps/rawapk (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/rawapk",
  name: "rawapk",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Rawapk"
};

export default {
  name: "rawapk",
  aliases: [],
  description: "Rawapk (API apps)",
  example: "rawapk",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
