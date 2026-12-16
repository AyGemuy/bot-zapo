// @generated wudysoft-api — /api/tools/alp-engine (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/alp-engine",
  name: "alp-engine",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Alp Engine",
  resp: ["styles", "count", "total", "categories"]
};

export default {
  name: "alp-engine",
  aliases: ["alpengine"],
  description: "Alp Engine (API tools)",
  example: "alp-engine",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
