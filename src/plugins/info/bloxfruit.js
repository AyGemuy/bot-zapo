// @generated wudysoft-api — /api/info/blox-fruit (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/blox-fruit","name":"bloxfruit","params":["type","item"],"required":[],"primary":null,"image":null,"title":"Blox Fruit"};

export default {
  name: "bloxfruit",
  aliases: ["blox-fruit"],
  description: "Blox Fruit (API info)",
  example: "bloxfruit",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
