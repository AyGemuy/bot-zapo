// @generated wudysoft-api — /api/nsfw/crotpedia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/crotpedia",
  name: "crotpedia",
  params: ["action", "query", "url"],
  required: ["action"],
  actions: ["search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Crotpedia"
};

export default {
  name: "crotpedia",
  aliases: [],
  description: "Crotpedia (API nsfw)",
  example: "crotpedia <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
