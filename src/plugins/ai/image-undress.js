// @generated wudysoft-api — /api/ai/image/undress
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/undress","name":"image-undress","versions":[1,2,3,4,5,6,7],"params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Image Undress","kind":"data","resp":["status","output","listData","data","msg","result","token","taskId","orderStatus","error","cover","width"]};

export default {
  name: "image-undress",
  aliases: ["imageundress"],
  description: "Image Undress (API ai) · 7 versi",
  example: "image-undress --v 7",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
