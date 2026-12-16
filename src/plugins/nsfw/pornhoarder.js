// @generated wudysoft-api — /api/nsfw/pornhoarder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/pornhoarder",
  name: "pornhoarder",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "home"],
  primary: null,
  image: null,
  title: "Pornhoarder"
};

export default {
  name: "pornhoarder",
  aliases: [],
  description: "Pornhoarder (API nsfw)",
  example: "pornhoarder",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
