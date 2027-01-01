// @generated wudysoft-api — /api/download/all
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/all","name":"download-all","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43],"params":["urlMedia","url","host","action","quality","consent","task_id","link","v","raw"],"required":[],"actions":["download","status","parse","captcha_required","captcha","verify_captcha","detect","platforms","visitor","notifications","app_info"],"options":{"action":["download","status","parse","captcha_required","captcha","verify_captcha","detect","platforms","visitor","notifications","app_info"]},"primary":"url","image":null,"title":"All","kind":"image","resp":["result","error","rawJson","provider","title","publisher","desc","duration","image","animated","frame","media"]};

export default {
  name: "download-all",
  aliases: ["downloadall"],
  description: "All (API download) · 43 versi",
  example: "download-all <url> --v 43",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
