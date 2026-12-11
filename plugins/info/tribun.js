// @generated wudysoft-api — /api/news/tribun (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/tribun",
  name: "tribun",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tribun",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "tribun",
  aliases: [],
  description: "Tribun (API news)",
  example: "tribun",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
