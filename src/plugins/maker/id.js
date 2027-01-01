// @generated wudysoft-api — /api/maker/id (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/id","name":"id","versions":[1],"params":[],"required":[],"primary":null,"image":null,"title":"Id"};

export default {
  name: "id",
  aliases: [],
  description: "Id (API maker) · 1 versi",
  example: "id --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
