// @generated wudysoft-api — /api/tools/g-vision (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/g-vision",
  name: "g-vision",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "G Vision"
};

export default {
  name: "g-vision",
  aliases: ["gvision"],
  description: "G Vision (API tools)",
  example: "g-vision",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
