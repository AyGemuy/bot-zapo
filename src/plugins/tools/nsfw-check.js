// @generated wudysoft-api — /api/tools/nsfw-check
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/nsfw-check","name":"nsfw-check","versions":[1,2,3,4],"params":["image"],"required":["image"],"primary":null,"image":"image","title":"Nsfw Check","kind":"data","resp":["success","code","result","error"]};

export default {
  name: "nsfw-check",
  aliases: ["nsfwcheck"],
  description: "Nsfw Check (API tools) · 4 versi",
  example: "nsfw-check --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
