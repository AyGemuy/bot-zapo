// @generated wudysoft-api — /api/stalker/instagram (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/instagram","name":"stalker-instagram","versions":[1,2,3,4,5,6,7,8],"v":{"1":{"params":["query","limit","type"],"required":["query"]},"2":{"params":["query"],"required":["query"]},"3":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"4":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"5":{"params":["query"],"required":["query"]},"6":{"params":["query"],"required":["query"],"resp":["username","fullName","profileImage","bio","followers","uploads","engagement","isVerified"]},"7":{"params":["query"],"required":["query"]},"8":{"params":["query","channel"],"required":["query"]}},"params":["query","channel"],"required":["query"],"primary":"query","image":null,"title":"Instagram"};

export default {
  name: "stalker-instagram",
  aliases: ["stalkerinstagram"],
  description: "Instagram (API stalker) · 8 versi",
  example: "stalker-instagram <query> --v 8",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
