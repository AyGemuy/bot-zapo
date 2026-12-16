// @generated wudysoft-api — /api/game/asahotak (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/asahotak",
  name: "asahotak",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Asahotak"
};

export default {
  name: "asahotak",
  aliases: [],
  description: "Asahotak (API game)",
  example: "asahotak",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
