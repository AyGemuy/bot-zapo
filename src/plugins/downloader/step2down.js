// @generated wudysoft-api — /api/download/step2down (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/step2down",
  name: "step2down",
  params: ["url"],
  required: [],
  primary: "url",
  image: null,
  title: "Step2down"
};

export default {
  name: "step2down",
  aliases: [],
  description: "Step2down (API download)",
  example: "step2down <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
