// @generated wudysoft-api — /api/info/gas-lpg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/gas-lpg","name":"gas-lpg","params":["action"],"required":[],"actions":["search"],"options":{"action":["search"]},"primary":null,"image":null,"title":"Gas Lpg"};

export default {
  name: "gas-lpg",
  aliases: ["gaslpg"],
  description: "Gas Lpg (API info)",
  example: "gas-lpg",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
