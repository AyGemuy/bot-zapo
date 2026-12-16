// @generated wudysoft-api — /api/tools/ilovepdf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ilovepdf",
  name: "ilovepdf",
  params: ["tool", "payload", "url", "file"],
  required: [],
  primary: "url",
  image: null,
  title: "Ilovepdf"
};

export default {
  name: "ilovepdf",
  aliases: [],
  description: "Ilovepdf (API tools)",
  example: "ilovepdf <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
