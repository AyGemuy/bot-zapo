// @generated wudysoft-api — /api/tools/v-num (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/v-num",
  name: "v-num",
  versions: [1, 2, 3],
  params: ["action", "site", "country", "number", "page", "count"],
  required: ["action"],
  actions: ["create", "message", "country"],
  primary: null,
  image: null,
  title: "V Num"
};

export default {
  name: "v-num",
  aliases: ["vnum"],
  description: "V Num (API tools) · 3 versi",
  example: "v-num --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
