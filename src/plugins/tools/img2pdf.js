// @generated wudysoft-api — /api/tools/img2pdf
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/img2pdf","name":"img2pdf","versions":[1,2,3],"params":["imageUrl","rawImages","images","includes","startsWith","split"],"required":[],"primary":null,"image":"imageUrl","title":"Img2pdf","kind":"data","resp":["url"]};

export default {
  name: "img2pdf",
  aliases: [],
  description: "Img2pdf (API tools) · 3 versi",
  example: "img2pdf --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
