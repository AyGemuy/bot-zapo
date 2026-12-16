// @generated wudysoft-api — /api/news/merdeka (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/merdeka",
  name: "merdeka",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Merdeka",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "merdeka",
  aliases: [],
  description: "Merdeka (API news)",
  example: "merdeka",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
