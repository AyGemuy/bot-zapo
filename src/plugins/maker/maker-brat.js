// @generated wudysoft-api — /api/maker/brat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/brat","name":"maker-brat","versions":[1,2,3,4,5,6,7],"params":["text","host","fontSize","blur"],"required":[],"primary":"text","image":null,"title":"Brat"};

export default {
  name: "maker-brat",
  aliases: ["makerbrat"],
  description: "Brat (API maker) · 7 versi",
  example: "maker-brat <text> --v 7",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
