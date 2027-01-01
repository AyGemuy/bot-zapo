// @generated wudysoft-api — /api/maker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker","name":"maker-","versions":[1],"params":["tools"],"required":["tools"],"primary":"tools","image":null,"title":""};

export default {
  name: "maker-",
  aliases: ["maker"],
  description: " (API maker) · 1 versi",
  example: "maker- <tools> --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
