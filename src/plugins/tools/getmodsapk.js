// @generated wudysoft-api — /api/apps/getmodsapk (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/getmodsapk",
  name: "getmodsapk",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Getmodsapk"
};

export default {
  name: "getmodsapk",
  aliases: [],
  description: "Getmodsapk (API apps)",
  example: "getmodsapk <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
