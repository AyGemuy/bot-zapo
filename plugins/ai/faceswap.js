// @generated wudysoft-api — /api/ai/faceswap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/faceswap",
  name: "faceswap",
  versions: [1, 2, 3, 4, 5],
  params: ["source", "target"],
  required: ["source", "target"],
  primary: "source",
  image: null,
  title: "Faceswap",
  kind: "text",
  resp: ["status", "message", "error", "msg"]
};

export default {
  name: "faceswap",
  aliases: [],
  description: "Faceswap (API ai) · 5 versi",
  example: "faceswap <source> --v 5",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
