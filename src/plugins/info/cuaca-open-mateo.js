// @generated wudysoft-api — /api/info/cuaca/open-mateo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/cuaca/open-mateo","name":"cuaca-open-mateo","params":["action","city"],"required":["action"],"actions":["weather","search","current","hourly","daily","rain_tracker","air_quality","bmkg","bmkg_alerts","radar","app_info"],"options":{"action":["weather","search","current","hourly","daily","rain_tracker","air_quality","bmkg","bmkg_alerts","radar","app_info"]},"primary":null,"image":null,"title":"Cuaca Open Mateo","resp":["action"]};

export default {
  name: "cuaca-open-mateo",
  aliases: ["cuacaopenmateo"],
  description: "Cuaca Open Mateo (API info)",
  example: "cuaca-open-mateo",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
