// @generated wudysoft-api — /api/nsfw/createporn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/createporn",
  name: "createporn",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail"],
  primary: null,
  image: null,
  title: "Createporn",
  resp: ["status", "action"]
};

export default {
  name: "createporn",
  aliases: [],
  description: "Createporn (API nsfw)",
  example: "createporn",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
