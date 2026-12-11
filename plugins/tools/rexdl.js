// @generated wudysoft-api — /api/apps/rexdl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/rexdl",
  name: "rexdl",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Rexdl"
};

export default {
  name: "rexdl",
  aliases: [],
  description: "Rexdl (API apps)",
  example: "rexdl <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
