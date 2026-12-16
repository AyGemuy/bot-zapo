// @generated wudysoft-api — /api/news/inews (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/inews",
  name: "inews",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Inews",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "inews",
  aliases: [],
  description: "Inews (API news)",
  example: "inews",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
