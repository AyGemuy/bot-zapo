// @generated wudysoft-api — /api/nsfw/rule34 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/rule34",
  name: "nsfw-rule34",
  versions: [1, 2, 3],
  params: ["action"],
  required: ["action"],
  actions: ["latest", "search", "detail", "home"],
  primary: null,
  image: null,
  title: "Rule34",
  resp: ["action"]
};

export default {
  name: "nsfw-rule34",
  aliases: ["nsfwrule34"],
  description: "Rule34 (API nsfw) · 3 versi",
  example: "nsfw-rule34 --v 3",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
