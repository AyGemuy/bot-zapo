// @generated wudysoft-api — /api/news/viva (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/viva",
  name: "viva",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Viva",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "viva",
  aliases: [],
  description: "Viva (API news)",
  example: "viva",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
