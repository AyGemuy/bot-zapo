// @generated wudysoft-api — /api/ai/kara-video (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/kara-video","name":"kara-video","params":["action","email","password","prompt","imageUrl","template","key","task_id"],"required":["action"],"actions":["register","login","txt2vid","img2vid","tmp2vid","subscription","list_key","del_key","status"],"options":{"action":["register","login","txt2vid","img2vid","tmp2vid","subscription","list_key","del_key","status"]},"primary":"prompt","image":"imageUrl","title":"Kara Video"};

export default {
  name: "kara-video",
  aliases: ["karavideo"],
  description: "Kara Video (API ai)",
  example: "kara-video <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
