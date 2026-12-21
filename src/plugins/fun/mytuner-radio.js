// @generated wudysoft-api — /api/sound/mytuner-radio (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/mytuner-radio","name":"mytuner-radio","params":["action"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":null,"image":null,"title":"Mytuner Radio"};

export default {
  name: "mytuner-radio",
  aliases: ["mytunerradio"],
  description: "Mytuner Radio (API sound)",
  example: "mytuner-radio",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
