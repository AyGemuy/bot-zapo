// @generated wudysoft-api — /api/ai/imaginemaker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imaginemaker",
  name: "imaginemaker",
  params: ["action"],
  required: ["action"],
  actions: [
    "txt2vid",
    "img2vid",
    "img2img",
    "template2video",
    "template",
    "templateDetail",
    "status",
    "styles"
  ],
  primary: null,
  image: null,
  title: "Imaginemaker"
};

export default {
  name: "imaginemaker",
  aliases: [],
  description: "Imaginemaker (API ai)",
  example: "imaginemaker",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
