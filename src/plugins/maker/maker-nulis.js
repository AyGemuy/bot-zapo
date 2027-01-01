// @generated wudysoft-api — /api/maker/nulis (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/nulis","name":"maker-nulis","versions":[1,2,3],"params":["waktu","hari","nama","kelas","text","type"],"required":[],"primary":"text","image":null,"title":"Nulis"};

export default {
  name: "maker-nulis",
  aliases: ["makernulis"],
  description: "Nulis (API maker) · 3 versi",
  example: "maker-nulis <text> --v 3",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
