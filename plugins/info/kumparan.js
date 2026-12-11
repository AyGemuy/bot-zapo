// @generated wudysoft-api — /api/news/kumparan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/kumparan",
  name: "kumparan",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Kumparan",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "kumparan",
  aliases: [],
  description: "Kumparan (API news)",
  example: "kumparan",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
