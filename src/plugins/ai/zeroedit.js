// @generated wudysoft-api — /api/ai/zero-edit (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/zero-edit","name":"zeroedit","params":["action","imageUrl","key"],"required":["action"],"actions":["register","generate","credit","list_key","del_key"],"primary":null,"image":"imageUrl","title":"Zero Edit"};

export default {
  name: "zeroedit",
  aliases: ["zero-edit"],
  description: "Zero Edit (API ai)",
  example: "zeroedit",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
