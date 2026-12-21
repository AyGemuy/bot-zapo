// @generated wudysoft-api — /api/download/threads (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/threads","name":"threads","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],"v":{"1":{"params":["url"],"required":["url"],"resp":["success","error"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["success","data","timestamp","cookies","error"]},"3":{"params":["url"],"required":["url"],"kind":"video","resp":["success","error","user","caption","downloads","video","errorDetails"]},"4":{"params":["url"],"required":["url"],"resp":["error"]},"5":{"params":["url"],"required":["url"],"resp":["error"]},"6":{"params":["url"],"required":["url"],"kind":"text","resp":["short_code","message","author","taken_at","stats","attachments"]},"7":{"params":["url"],"required":["url"],"kind":"text","resp":["success","user","caption","media","error","errorDetails"]},"8":{"params":["url","output","quality"],"required":["url"],"kind":"video","resp":["success","user","caption","media","buffer","filename"]},"9":{"params":["url"],"required":["url"]},"10":{"params":["url"],"required":["url"]},"11":{"params":["url"],"required":["url"],"resp":["success","error"]},"12":{"params":["url"],"required":["url"],"kind":"text","resp":["success","error","user","caption","media","errorDetails"]},"13":{"params":["url"],"required":["url"],"kind":"text","resp":["success","user","caption","media","error","errorDetails"]},"14":{"params":["url"],"required":["url"],"resp":["success","error","media","errorDetails"]},"15":{"params":["url"],"required":["url"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Threads"};

export default {
  name: "threads",
  aliases: [],
  description: "Threads (API download) · 15 versi",
  example: "threads <url> --v 15",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
