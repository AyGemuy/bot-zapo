// @generated wudysoft-api — /api/download/slide-share
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/slide-share","name":"slide-share","versions":[1,2,3,4,5],"params":["action","query","url"],"required":[],"actions":["search","download"],"options":{"action":["search","download"]},"primary":"query","image":null,"title":"Slide Share","kind":"data","resp":["download","image_urls","image_count","format","buffer","success"]};

export default {
  name: "slide-share",
  aliases: ["slideshare"],
  description: "Slide Share (API download) · 5 versi",
  example: "slide-share <query> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
