// @generated wudysoft-api — /api/canvas/image-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/image-gen","name":"image-gen","params":["type","json","format"],"required":["type"],"primary":"type","image":null,"title":"Image Gen","resp":["status","type","contentType","base64"]};

export default {
  name: "image-gen",
  aliases: ["imagegen"],
  description: "Image Gen (API canvas)",
  example: "image-gen <type>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
