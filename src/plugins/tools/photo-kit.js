// @generated wudysoft-api — /api/tools/photo-kit (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/photo-kit","name":"photo-kit","params":["image","imageUrl","prompt","strength","use_cutout","seed"],"required":["image","prompt"],"primary":"prompt","image":"imageUrl","title":"Photo Kit"};

export default {
  name: "photo-kit",
  aliases: [],
  description: "Photo Kit (API tools)",
  example: "photo-kit <prompt>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
