// @generated wudysoft-api — /api/tools/google-weather (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/google-weather","name":"google-weather","params":["action","city","language","lang","country"],"required":["action"],"actions":["weather","current","hourly","daily","search_location","geocode","reverse_geocode"],"options":{"action":["weather","current","hourly","daily","search_location","geocode","reverse_geocode"]},"primary":null,"image":null,"title":"Google Weather","resp":["action"]};

export default {
  name: "google-weather",
  aliases: ["googleweather"],
  description: "Google Weather (API tools)",
  example: "google-weather",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
