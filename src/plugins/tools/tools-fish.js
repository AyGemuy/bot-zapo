// @generated wudysoft-api — /api/tools/fish (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/fish",
  name: "tools-fish",
  params: ["endpoint"],
  required: ["endpoint"],
  primary: "endpoint",
  image: null,
  title: "Fish"
};

export default {
  name: "tools-fish",
  aliases: ["toolsfish"],
  description: "Fish (API tools)",
  example: "tools-fish <endpoint>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
