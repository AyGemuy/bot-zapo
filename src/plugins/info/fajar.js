// @generated wudysoft-api — /api/news/fajar (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/fajar",
  name: "fajar",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Fajar",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "fajar",
  aliases: [],
  description: "Fajar (API news)",
  example: "fajar",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
