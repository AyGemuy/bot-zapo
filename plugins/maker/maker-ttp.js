// @generated wudysoft-api — /api/maker/ttp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/ttp",
  name: "maker-ttp",
  versions: [1, 2],
  params: ["text", "type"],
  required: [],
  primary: "text",
  image: null,
  title: "Ttp"
};

export default {
  name: "maker-ttp",
  aliases: ["makerttp"],
  description: "Ttp (API maker) · 2 versi",
  example: "maker-ttp <text> --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
