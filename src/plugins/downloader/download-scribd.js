// @generated wudysoft-api — /api/download/scribd
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/scribd","name":"download-scribd","versions":[1,2,3,4,5],"params":["url","action","id","query","extras","doc_id","duration"],"required":[],"actions":["home","home_struct","camp_home","disc_interest","disc_view","account","profile","search","suggest","struct_search","detail","access","related","token","reviews"],"options":{"action":["home","home_struct","camp_home","disc_interest","disc_view","account","profile","search","suggest","struct_search","detail","access","related","token","reviews"]},"primary":"url","image":null,"title":"Scribd","kind":"text","resp":["success","id","title","error","status","name","size","mime","host","message","slug","result"]};

export default {
  name: "download-scribd",
  aliases: ["downloadscribd"],
  description: "Scribd (API download) · 5 versi",
  example: "download-scribd <url> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
