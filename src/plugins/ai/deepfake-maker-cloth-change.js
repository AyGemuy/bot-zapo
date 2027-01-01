// @generated wudysoft-api — /api/ai/deepfake-maker/cloth-change (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deepfake-maker/cloth-change","name":"deepfake-maker-cloth-change","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Deepfake Maker Cloth Change","resp":["success","result_url","error"]};

export default {
  name: "deepfake-maker-cloth-change",
  aliases: ["deepfakemakerclothchange"],
  description: "Deepfake Maker Cloth Change (API ai)",
  example: "deepfake-maker-cloth-change",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
