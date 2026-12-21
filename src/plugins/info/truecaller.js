// @generated wudysoft-api — /api/info/truecaller (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/truecaller","name":"truecaller","params":["action","number","key","otp","token","numbers"],"required":[],"actions":["login","otp","search","search_bulk"],"options":{"action":["login","otp","search","search_bulk"]},"primary":null,"image":null,"title":"Truecaller"};

export default {
  name: "truecaller",
  aliases: [],
  description: "Truecaller (API info)",
  example: "truecaller",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
