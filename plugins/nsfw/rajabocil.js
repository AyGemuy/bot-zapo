// @generated wudysoft-api — /api/nsfw/rajabocil (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/rajabocil",
  name: "rajabocil",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail"],
  primary: null,
  image: null,
  title: "Rajabocil",
  resp: ["status", "action"]
};

export default {
  name: "rajabocil",
  aliases: [],
  description: "Rajabocil (API nsfw)",
  example: "rajabocil",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
