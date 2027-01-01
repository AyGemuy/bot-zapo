// @generated wudysoft-api — /api/tools/iloveimg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/iloveimg","name":"tools-iloveimg","params":["action","url","scale","raw","media","image","img"],"required":["action"],"actions":["tools","upscale","compress","resize","crop","convert","removebg","blur","html","process"],"options":{"action":["tools","upscale","compress","resize","crop","convert","removebg","blur","html","process"]},"primary":"url","image":"image","title":"Iloveimg","resp":["action"]};

export default {
  name: "tools-iloveimg",
  aliases: ["toolsiloveimg"],
  description: "Iloveimg (API tools)",
  example: "tools-iloveimg <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
