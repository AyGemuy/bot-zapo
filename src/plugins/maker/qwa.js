// @generated wudysoft-api — /api/maker/qwa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/qwa","name":"qwa","versions":[1],"v":{"1":{"params":["message"],"required":["message"]}},"params":["message"],"required":["message"],"primary":"message","image":null,"title":"Qwa"};

export default {
  name: "qwa",
  aliases: [],
  description: "Qwa (API maker) · 1 versi",
  example: "qwa <message> --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
