// @generated wudysoft-api — /api/maker/blue-archive (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/blue-archive",
  name: "blue-archive",
  versions: [1, 2, 3, 4],
  params: ["text", "textL", "textR", "x", "y"],
  required: [],
  primary: "text",
  image: null,
  title: "Blue Archive"
};

export default {
  name: "blue-archive",
  aliases: ["bluearchive"],
  description: "Blue Archive (API maker) · 4 versi",
  example: "blue-archive <text> --v 4",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
