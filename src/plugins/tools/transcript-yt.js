// @generated wudysoft-api — /api/tools/transcript/yt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/transcript/yt","name":"transcript-yt","versions":[1,2,3,4,5,6,7,8,9,10],"v":{"1":{"params":["url","format"],"required":[],"kind":"data","resp":["result"]},"2":{"params":["url","type"],"required":[],"kind":"data","resp":["result"]},"3":{"params":["url","include"],"required":["url"],"kind":"data","resp":["result"]},"4":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"5":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"6":{"params":["url"],"required":["url"],"kind":"text","resp":["status","message","title","url","subtitles"]},"7":{"params":["url"],"required":["url"]},"8":{"params":["url"],"required":["url"],"kind":"text","resp":["videoDetails","transcript","relatedVideos","error"]},"9":{"params":["url"],"required":["url"],"kind":"data","resp":["title","thumbnail","duration","detail"]},"10":{"params":["url"],"required":["url"],"resp":["error"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Transcript Yt","resp":["error"]};

export default {
  name: "transcript-yt",
  aliases: ["transcriptyt"],
  description: "Transcript Yt (API tools) · 10 versi",
  example: "transcript-yt <url> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
