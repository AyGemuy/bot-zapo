// @generated wudysoft-api — /api/tools/enchant (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/enchant",
  name: "enchant",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Enchant",
  resp: ["input", "converted"]
};

export default {
  name: "enchant",
  aliases: [],
  description: "Enchant (API tools)",
  example: "enchant <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
