// @generated wudysoft-api — /api/tools/roasting (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/roasting",
  name: "roasting",
  params: ["name", "type"],
  required: ["name", "type"],
  primary: "name",
  image: null,
  title: "Roasting"
};

export default {
  name: "roasting",
  aliases: [],
  description: "Roasting (API tools)",
  example: "roasting <name>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
