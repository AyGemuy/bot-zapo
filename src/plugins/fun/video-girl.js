// @generated wudysoft-api — /api/random/video/girl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/video/girl",
  name: "video-girl",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Video Girl"
};

export default {
  name: "video-girl",
  aliases: ["videogirl"],
  description: "Video Girl (API random)",
  example: "video-girl",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
