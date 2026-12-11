// @generated wudysoft-api — /api/news/liputan6 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/liputan6",
  name: "liputan6",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Liputan6",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "liputan6",
  aliases: [],
  description: "Liputan6 (API news)",
  example: "liputan6",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
