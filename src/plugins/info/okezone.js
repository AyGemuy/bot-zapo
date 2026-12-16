// @generated wudysoft-api — /api/news/okezone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/okezone",
  name: "okezone",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Okezone",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "okezone",
  aliases: [],
  description: "Okezone (API news)",
  example: "okezone",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
