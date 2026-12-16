// @generated wudysoft-api — /api/tools/appmaker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/appmaker",
  name: "appmaker",
  params: ["action", "appId"],
  required: [],
  actions: ["create", "check"],
  primary: null,
  image: null,
  title: "Appmaker"
};

export default {
  name: "appmaker",
  aliases: [],
  description: "Appmaker (API tools)",
  example: "appmaker",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
