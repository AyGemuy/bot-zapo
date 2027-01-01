// @generated wudysoft-api — /api/maker/carbon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/carbon","name":"maker-carbon","versions":[1,2,3,4,5,6,7],"params":["code"],"required":["code"],"primary":"code","image":null,"title":"Carbon"};

export default {
  name: "maker-carbon",
  aliases: ["makercarbon"],
  description: "Carbon (API maker) · 7 versi",
  example: "maker-carbon <code> --v 7",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
