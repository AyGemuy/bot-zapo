// @generated wudysoft-api — /api/ai/txt2img/nsfwalex (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/nsfwalex",
  name: "txt2img-nsfwalex",
  params: ["_"],
  required: [],
  primary: null,
  image: null,
  title: "Txt2img Nsfwalex"
};

export default {
  name: "txt2img-nsfwalex",
  aliases: ["txt2imgnsfwalex"],
  description: "Txt2img Nsfwalex (API ai)",
  example: "txt2img-nsfwalex",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
