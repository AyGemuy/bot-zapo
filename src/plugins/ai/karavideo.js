// @generated wudysoft-api — /api/ai/karavideo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/karavideo",
  name: "karavideo",
  params: ["action"],
  required: ["action"],
  actions: [
    "register",
    "login",
    "txt2vid",
    "img2vid",
    "tmp2vid",
    "subscription",
    "list_key",
    "del_key",
    "status"
  ],
  primary: null,
  image: null,
  title: "Karavideo"
};

export default {
  name: "karavideo",
  aliases: [],
  description: "Karavideo (API ai)",
  example: "karavideo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
