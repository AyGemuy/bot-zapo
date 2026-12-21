// @generated wudysoft-api — /api/canvas/image-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/image-gen","name":"imagegen","params":["type","json","format"],"required":[],"primary":null,"image":null,"title":"Image Gen","resp":["status","type","contentType","base64"]};

export default {
  name: "imagegen",
  aliases: ["image-gen"],
  description: "Image Gen (API canvas)",
  example: "imagegen",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
