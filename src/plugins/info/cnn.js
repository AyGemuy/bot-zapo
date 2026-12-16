// @generated wudysoft-api — /api/news/cnn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/cnn",
  name: "cnn",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Cnn",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "cnn",
  aliases: [],
  description: "Cnn (API news)",
  example: "cnn",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
