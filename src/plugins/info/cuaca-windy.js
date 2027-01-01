// @generated wudysoft-api — /api/info/cuaca/windy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/cuaca/windy","name":"cuaca-windy","params":["action","lat","lon","model","days"],"required":["action"],"actions":["forecast","current","models","search","reverse","timezone","elevation","air_quality","stations","observations","webcams","tides","alerts","login","session_info"],"options":{"action":["forecast","current","models","search","reverse","timezone","elevation","air_quality","stations","observations","webcams","tides","alerts","login","session_info"]},"primary":null,"image":null,"title":"Cuaca Windy","resp":["action"]};

export default {
  name: "cuaca-windy",
  aliases: ["cuacawindy"],
  description: "Cuaca Windy (API info)",
  example: "cuaca-windy",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
