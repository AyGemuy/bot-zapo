// @generated wudysoft-api — /api/top-up (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"top-up","name":"top-up-","versions":[1,2,3,4],"v":{"1":{"params":["action","type","alias"],"required":[],"actions":["create","check","product","detail","data"]},"2":{"params":["action"],"required":[],"actions":["create","check"]},"3":{"params":["action"],"required":[],"actions":["create","check"]},"4":{"params":["action"],"required":[],"actions":["create","check"]}},"params":["action"],"required":[],"actions":["create","check"],"primary":null,"image":null,"title":""};

export default {
  name: "top-up-",
  aliases: ["topup"],
  description: " (API top-up) · 4 versi",
  example: "top-up- --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
