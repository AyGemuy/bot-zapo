// @generated wudysoft-api — /api/ai/txt2img/toyworld (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/toyworld",
  name: "txt2img-toyworld",
  params: ["action"],
  required: ["action"],
  actions: ["create", "models"],
  primary: null,
  image: null,
  title: "Txt2img Toyworld"
};

export default {
  name: "txt2img-toyworld",
  aliases: ["txt2imgtoyworld"],
  description: "Txt2img Toyworld (API ai)",
  example: "txt2img-toyworld",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
