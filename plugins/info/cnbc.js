// @generated wudysoft-api — /api/news/cnbc (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/cnbc",
  name: "cnbc",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Cnbc",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "cnbc",
  aliases: [],
  description: "Cnbc (API news)",
  example: "cnbc",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
