// @generated wudysoft-api — /api/ai/oms (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/oms",
  name: "oms",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Oms"
};

export default {
  name: "oms",
  aliases: [],
  description: "Oms (API ai)",
  example: "oms",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
