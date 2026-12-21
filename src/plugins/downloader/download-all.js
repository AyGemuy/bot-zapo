// @generated wudysoft-api — /api/download/all (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/all","name":"download-all","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42],"v":{"1":{"params":["url","urlMedia"],"required":["urlMedia"]},"2":{"params":["url"],"required":["url"]},"3":{"params":["url","link"],"required":["link"]},"4":{"params":["url"],"required":[],"kind":"data","resp":["success","data"]},"5":{"params":["url"],"required":["url"],"kind":"data","resp":["status","error","data"]},"6":{"params":["url","quality"],"required":[]},"7":{"params":["url"],"required":["url"],"kind":"data","resp":["success","result"]},"8":{"params":["url","host"],"required":["url"]},"9":{"params":["url"],"required":[],"kind":"data","resp":["result"]},"10":{"params":["url"],"required":[],"kind":"data","resp":["result"]},"11":{"params":["url","host"],"required":[],"kind":"data","resp":["result"]},"12":{"params":["url"],"required":[],"kind":"data","resp":["result"]},"13":{"params":["url"],"required":[],"kind":"data","resp":["result"]},"14":{"params":["url"],"required":[],"kind":"data","resp":["result"]},"15":{"params":["url"],"required":[],"kind":"data","resp":["result"]},"16":{"params":["url"],"required":[]},"17":{"params":["url"],"required":[]},"18":{"params":["url"],"required":[],"kind":"data","resp":["error","result","rawJson"]},"19":{"params":["action","url","quality","consent","task_id"],"required":["action"],"actions":["download","status"]},"20":{"params":["url"],"required":[],"resp":["error","provider"]},"21":{"params":["url"],"required":[],"kind":"image","resp":["title","publisher","desc","duration","image","animated","frame","media","error","message"]},"22":{"params":["url"],"required":[]},"23":{"params":["url"],"required":["url"]},"24":{"params":["url"],"required":["url"]},"25":{"params":["url"],"required":["url"],"kind":"text","resp":["error","message","status"]},"26":{"params":["url"],"required":["url"],"resp":["success","error"]},"27":{"params":["url"],"required":["url"]},"28":{"params":["url"],"required":["url"]},"29":{"params":["url"],"required":["url"],"kind":"data","resp":["result","error"]},"30":{"params":["url"],"required":["url"],"kind":"data","resp":["success","result","error"]},"31":{"params":["url"],"required":["url"]},"32":{"params":["url"],"required":["url"],"kind":"text","resp":["success","source","title","thumb","owner","meta","media","ts","message"]},"33":{"params":[],"required":[],"kind":"text","resp":["success","mode","status","data","message","error_code"]},"34":{"params":["url"],"required":["url"],"kind":"image","resp":["video","media","image"]},"35":{"params":["url"],"required":["url"],"resp":["error","status","msg"]},"36":{"params":["url"],"required":["url"]},"37":{"params":["url"],"required":["url"],"kind":"data","resp":["status","result"]},"38":{"params":["url"],"required":["url"]},"39":{"params":["url"],"required":["url"]},"40":{"params":["url"],"required":["url"]},"41":{"params":["url"],"required":["url"],"kind":"data","resp":["status","result"]},"42":{"params":["url"],"required":["url"],"kind":"text","resp":["error","message"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"All","kind":"text","resp":["error","message"]};

export default {
  name: "download-all",
  aliases: ["downloadall"],
  description: "All (API download) · 42 versi",
  example: "download-all <url> --v 42",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
