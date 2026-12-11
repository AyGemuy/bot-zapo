// @generated wudysoft-api — /api/tools/facial-age (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/facial-age",
  name: "facial-age",
  params: ["imgUrl"],
  required: [],
  primary: null,
  image: null,
  title: "Facial Age",
  resp: ["age", "gender", "expression", "faceShape"]
};

export default {
  name: "facial-age",
  aliases: ["facialage"],
  description: "Facial Age (API tools)",
  example: "facial-age",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
