// @generated wudysoft-api — /api/info/primbon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/primbon","name":"info-primbon","params":["path"],"required":["path"],"method":"get","primary":"path","image":null,"title":"Primbon"};

export default {
  name: "info-primbon",
  aliases: ["infoprimbon"],
  description: "Primbon (API info)",
  example: "info-primbon <path>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
