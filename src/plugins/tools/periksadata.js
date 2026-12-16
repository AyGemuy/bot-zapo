// @generated wudysoft-api — /api/tools/periksadata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/periksadata",
  name: "periksadata",
  params: ["email"],
  required: ["email"],
  primary: "email",
  image: null,
  title: "Periksadata",
  kind: "text",
  resp: [
    "email",
    "status",
    "message",
    "totalIncidents",
    "totalDataLeaked",
    "breaches",
    "recommendations",
    "error"
  ]
};

export default {
  name: "periksadata",
  aliases: [],
  description: "Periksadata (API tools)",
  example: "periksadata <email>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
