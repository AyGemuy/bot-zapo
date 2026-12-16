// @generated wudysoft-api — /api/apps/gplay/detail (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/gplay/detail",
  name: "gplay-detail",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Gplay Detail",
  kind: "text",
  resp: ["error", "message"]
};

export default {
  name: "gplay-detail",
  aliases: ["gplaydetail"],
  description: "Gplay Detail (API apps)",
  example: "gplay-detail <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
