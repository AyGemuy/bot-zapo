// @generated wudysoft-api — /api/nsfw/bokep-tod (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/bokep-tod","name":"bokep-tod","versions":[1,2],"params":["action","page","slug","tag","query","keyword","q","url"],"required":["action"],"actions":["home","tag","search","detail"],"options":{"action":["home","tag","search","detail"]},"primary":"query","image":null,"title":"Bokep Tod","resp":["action"]};

export default {
  name: "bokep-tod",
  aliases: [],
  description: "Bokep Tod (API nsfw) · 2 versi",
  example: "bokep-tod <query> --v 2",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
