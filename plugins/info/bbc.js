// @generated wudysoft-api — /api/news/bbc (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/bbc",
  name: "bbc",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Bbc",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "bbc",
  aliases: [],
  description: "Bbc (API news)",
  example: "bbc",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
