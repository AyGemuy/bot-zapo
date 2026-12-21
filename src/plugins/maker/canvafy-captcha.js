// @generated wudysoft-api — /api/canvas/canvafy/captcha
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/captcha","name":"canvafy-captcha","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Captcha","kind":"image"};

export default {
  name: "canvafy-captcha",
  aliases: ["canvafycaptcha"],
  description: "Canvafy Captcha (API canvas)",
  example: "canvafy-captcha",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
