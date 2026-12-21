// @generated wudysoft-api — /api/ai/mayavip (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/mayavip","name":"mayavip","params":["action","udid","debug","to_user_id","msg_id","text_content","other_id","id","msg_ids"],"required":["action"],"actions":["ensure","user_info","search","chat","chat_list","model","read"],"options":{"action":["ensure","user_info","search","chat","chat_list","model","read"]},"primary":"id","image":null,"title":"Mayavip"};

export default {
  name: "mayavip",
  aliases: [],
  description: "Mayavip (API ai)",
  example: "mayavip <id>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
