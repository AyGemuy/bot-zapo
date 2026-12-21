// @generated wudysoft-api — /api/info/blox-fruit (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/blox-fruit","name":"blox-fruit","params":["type","item"],"required":[],"options":{"type":["stock","value-list","details","trades"]},"primary":null,"image":null,"title":"Blox Fruit"};

export default {
  name: "blox-fruit",
  aliases: ["bloxfruit"],
  description: "Blox Fruit (API info)",
  example: "blox-fruit",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
