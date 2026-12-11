// @generated wudysoft-api — /api/search/carisinyal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/carisinyal",
  name: "carisinyal",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Carisinyal",
  resp: ["status", "action"]
};

export default {
  name: "carisinyal",
  aliases: [],
  description: "Carisinyal (API search)",
  example: "carisinyal",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
