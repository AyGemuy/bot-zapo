// @generated wudysoft-api — /api/maker/memory (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/memory",
  name: "memory",
  params: ["name"],
  required: ["name"],
  primary: "name",
  image: null,
  title: "Memory"
};

export default {
  name: "memory",
  aliases: [],
  description: "Memory (API maker)",
  example: "memory <name>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
