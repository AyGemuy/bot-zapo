// @generated wudysoft-api — /api/download/slide-share (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/slide-share","name":"slideshare","versions":[1,2,3,4,5],"v":{"1":{"params":["action","query","url"],"required":["action"],"actions":["search","download"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["download"]},"3":{"params":["url"],"required":["url"],"resp":["image_urls","image_count","format","buffer"]},"4":{"params":["url"],"required":["url"],"resp":["success","image_urls","image_count","format","buffer"]},"5":{"params":["url"],"required":["url"],"resp":["success","image_urls","image_count","format"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Slide Share","resp":["success","image_urls","image_count","format"]};

export default {
  name: "slideshare",
  aliases: ["slide-share"],
  description: "Slide Share (API download) · 5 versi",
  example: "slideshare <url> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
