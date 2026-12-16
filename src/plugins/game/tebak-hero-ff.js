// @generated wudysoft-api — /api/game/tebak-hero-ff (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-hero-ff",
  name: "tebak-hero-ff",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Hero Ff",
  kind: "text",
  resp: ["status", "quiz", "message"]
};

export default {
  name: "tebak-hero-ff",
  aliases: ["tebakheroff"],
  description: "Tebak Hero Ff (API game)",
  example: "tebak-hero-ff",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
