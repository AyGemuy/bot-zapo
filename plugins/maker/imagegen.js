// @generated wudysoft-api — /api/canvas/imagegen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "canvas/imagegen",
  name: "imagegen",
  params: ["type", "json", "format"],
  required: [],
  primary: null,
  image: null,
  title: "Imagegen",
  resp: ["status", "type", "contentType", "base64"]
};

export default {
  name: "imagegen",
  aliases: [],
  description: "Imagegen (API canvas)",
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
