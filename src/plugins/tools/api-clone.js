// @generated wudysoft-api — /api/tools/api-clone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/api-clone","name":"api-clone","params":["apiUrl","api"],"required":["apiUrl"],"primary":"apiUrl","image":null,"title":"Api Clone"};

export default {
  name: "api-clone",
  aliases: ["apiclone"],
  description: "Api Clone (API tools)",
  example: "api-clone <apiUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
