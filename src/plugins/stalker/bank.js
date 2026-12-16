// @generated wudysoft-api — /api/stalker/bank (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "stalker/bank",
  name: "bank",
  params: ["rekening", "bankType"],
  required: ["rekening", "bankType"],
  primary: "rekening",
  image: null,
  title: "Bank"
};

export default {
  name: "bank",
  aliases: [],
  description: "Bank (API stalker)",
  example: "bank <rekening>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
