// @generated wudysoft-api — /api/ai/image/avatar-gen
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/avatar-gen","name":"image-avatar-gen","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Image Avatar Gen","kind":"data","resp":["success","result","details","error"]};

export default {
  name: "image-avatar-gen",
  aliases: ["imageavatargen"],
  description: "Image Avatar Gen (API ai)",
  example: "image-avatar-gen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
