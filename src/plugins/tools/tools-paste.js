// @generated wudysoft-api — /api/tools/paste
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/paste","name":"tools-paste","versions":[1,2,3,4,5,6,7,8,9,10,11,12],"params":["page","limit","q","action","key","title","content","raw","output","syntax","expireIn","strict","adminKey","id","deleteToken","input","data","password","expired","language","name"],"required":[],"actions":["create","read","delete","raw"],"options":{"action":["create","read","delete","raw"]},"primary":"q","image":null,"title":"Paste","kind":"data","resp":["status","url"]};

export default {
  name: "tools-paste",
  aliases: ["toolspaste"],
  description: "Paste (API tools) · 12 versi",
  example: "tools-paste <q> --v 12",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
