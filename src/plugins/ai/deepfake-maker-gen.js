// @generated wudysoft-api — /api/ai/deepfake-maker/gen
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deepfake-maker/gen","name":"deepfake-maker-gen","params":["imageUrl","mode"],"required":[],"primary":null,"image":"imageUrl","title":"Deepfake Maker Gen","kind":"data","resp":["success","completed","data","generate_url","attempt","error","status"]};

export default {
  name: "deepfake-maker-gen",
  aliases: ["deepfakemakergen"],
  description: "Deepfake Maker Gen (API ai)",
  example: "deepfake-maker-gen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
