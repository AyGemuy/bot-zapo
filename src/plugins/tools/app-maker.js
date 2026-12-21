// @generated wudysoft-api — /api/tools/app-maker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/app-maker","name":"app-maker","params":["action","appId"],"required":[],"actions":["create","check"],"options":{"action":["create","check"]},"primary":null,"image":null,"title":"App Maker"};

export default {
  name: "app-maker",
  aliases: ["appmaker"],
  description: "App Maker (API tools)",
  example: "app-maker",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
