// @generated wudysoft-api — /api/tools/online-convert
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/online-convert","name":"onlineconvert","params":[],"required":[],"primary":null,"image":null,"title":"Online Convert","kind":"data","resp":["status","result","meta"]};

export default {
  name: "onlineconvert",
  aliases: ["online-convert"],
  description: "Online Convert (API tools)",
  example: "onlineconvert",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
