// @generated wudysoft-api — /api/ai/bestphoto (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/bestphoto",
  name: "bestphoto",
  params: ["action"],
  required: ["action"],
  actions: [
    "register",
    "login",
    "user_info",
    "txt2img",
    "img2img",
    "txt2vid",
    "img2vid",
    "status_txt2img",
    "status_img2img",
    "status_vid",
    "list_key",
    "del_key"
  ],
  primary: null,
  image: null,
  title: "Bestphoto"
};

export default {
  name: "bestphoto",
  aliases: [],
  description: "Bestphoto (API ai)",
  example: "bestphoto",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
