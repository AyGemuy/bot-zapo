// @generated wudysoft-api — /api/tools/txt-in-video (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/txt-in-video",
  name: "txt-in-video",
  params: ["link", "text1", "text2"],
  required: ["link", "text1", "text2"],
  primary: "link",
  image: null,
  title: "Txt In Video"
};

export default {
  name: "txt-in-video",
  aliases: ["txtinvideo"],
  description: "Txt In Video (API tools)",
  example: "txt-in-video <link>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
