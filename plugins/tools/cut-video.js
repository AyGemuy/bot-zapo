// @generated wudysoft-api — /api/tools/cut-video (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/cut-video",
  name: "cut-video",
  params: ["link", "start", "end"],
  required: ["link", "start", "end"],
  primary: "link",
  image: null,
  title: "Cut Video"
};

export default {
  name: "cut-video",
  aliases: ["cutvideo"],
  description: "Cut Video (API tools)",
  example: "cut-video <link>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
