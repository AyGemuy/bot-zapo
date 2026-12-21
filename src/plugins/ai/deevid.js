// @generated wudysoft-api — /api/ai/deevid
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deevid","name":"deevid","versions":[1,2],"v":{"1":{"params":["action","email","password","prompt","imageUrl","task_id","key"],"required":["action"],"actions":["register","login","txt2vid","img2vid","txt2img","img2img","status_video","status_image","list_key","del_key"]},"2":{"params":["action","image1","image2","task_id"],"required":[],"actions":["generate","status"],"kind":"data","resp":["success","data","duration"]}},"params":["action","image1","image2","task_id"],"required":[],"actions":["generate","status"],"primary":null,"image":null,"title":"Deevid","kind":"data","resp":["success","data","duration"]};

export default {
  name: "deevid",
  aliases: [],
  description: "Deevid (API ai) · 2 versi",
  example: "deevid --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
