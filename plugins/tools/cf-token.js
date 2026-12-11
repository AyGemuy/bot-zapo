// @generated wudysoft-api — /api/tools/cf-token (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/cf-token",
  name: "cf-token",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Cf Token",
  resp: ["error", "provider", "token", "elapsed"]
};

export default {
  name: "cf-token",
  aliases: ["cftoken"],
  description: "Cf Token (API tools)",
  example: "cf-token",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
