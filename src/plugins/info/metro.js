// @generated wudysoft-api — /api/news/metro (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/metro",
  name: "metro",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Metro",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "metro",
  aliases: [],
  description: "Metro (API news)",
  example: "metro",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
