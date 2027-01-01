// @generated wudysoft-api — /api/tools/shazam (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/shazam","name":"tools-shazam","params":["action","q","audio","url","input"],"required":["action"],"actions":["recognize","search","track","youtube","lookup","song","artist","album","geolocate"],"options":{"action":["recognize","search","track","youtube","lookup","song","artist","album","geolocate"]},"primary":"q","image":null,"title":"Shazam","resp":["action"]};

export default {
  name: "tools-shazam",
  aliases: ["toolsshazam"],
  description: "Shazam (API tools)",
  example: "tools-shazam <q>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
