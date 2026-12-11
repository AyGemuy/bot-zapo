// @generated wudysoft-api — /api/news/indozone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/indozone",
  name: "indozone",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Indozone",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "indozone",
  aliases: [],
  description: "Indozone (API news)",
  example: "indozone",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
