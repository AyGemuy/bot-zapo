// @generated wudysoft-api — /api/download/smule (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/smule","name":"smule","versions":[1,2,3],"v":{"1":{"params":["url"],"required":["url"],"kind":"data","resp":["downloadUrl","filename","converted","directDownload"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["title","thumbnail","downloadUrl","filename","quality","format","rawInfo"]},"3":{"params":["url"],"required":["url"],"kind":"text","resp":["success","error","debug","code","message"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Smule","kind":"text","resp":["success","error","debug","code","message"]};

export default {
  name: "smule",
  aliases: [],
  description: "Smule (API download) · 3 versi",
  example: "smule <url> --v 3",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
