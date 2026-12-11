// @generated wudysoft-api — /api/tools/beauty-score (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/beauty-score",
  name: "beauty-score",
  params: ["imgUrl"],
  required: [],
  primary: null,
  image: null,
  title: "Beauty Score",
  resp: ["score", "gender", "age", "expression", "faceShape"]
};

export default {
  name: "beauty-score",
  aliases: ["beautyscore"],
  description: "Beauty Score (API tools)",
  example: "beauty-score",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
