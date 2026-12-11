// @generated wudysoft-api — /api/nsfw/indoporn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/indoporn",
  name: "indoporn",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail"],
  primary: null,
  image: null,
  title: "Indoporn",
  resp: ["action"]
};

export default {
  name: "indoporn",
  aliases: [],
  description: "Indoporn (API nsfw)",
  example: "indoporn",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
