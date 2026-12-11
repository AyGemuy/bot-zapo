// @generated wudysoft-api — /api/info/bloxfruit (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/bloxfruit",
  name: "bloxfruit",
  params: ["type", "item"],
  required: [],
  primary: null,
  image: null,
  title: "Bloxfruit"
};

export default {
  name: "bloxfruit",
  aliases: [],
  description: "Bloxfruit (API info)",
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
