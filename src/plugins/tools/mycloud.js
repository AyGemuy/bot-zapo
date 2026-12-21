// @generated wudysoft-api — /api/tools/mycloud (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/mycloud","name":"mycloud","params":["action"],"required":["action"],"actions":["reg_dev","refresh","list_files","list_folders","upload","download","remove"],"options":{"action":["reg_dev","refresh","list_files","list_folders","upload","download","remove"]},"primary":null,"image":null,"title":"Mycloud","resp":["action"]};

export default {
  name: "mycloud",
  aliases: [],
  description: "Mycloud (API tools)",
  example: "mycloud",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
