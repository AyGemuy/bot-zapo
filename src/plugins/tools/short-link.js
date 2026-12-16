// @generated wudysoft-api — /api/tools/short-link
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/short-link",
  name: "short-link",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  params: ["url", "type"],
  required: [],
  primary: "url",
  image: null,
  title: "Short Link",
  kind: "data",
  resp: [
    "result",
    "success",
    "original",
    "short",
    "stats",
    "error",
    "id",
    "created",
    "updated",
    "url",
    "qr",
    "alias"
  ]
};

export default {
  name: "short-link",
  aliases: ["shortlink"],
  description: "Short Link (API tools) · 10 versi",
  example: "short-link <url> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
