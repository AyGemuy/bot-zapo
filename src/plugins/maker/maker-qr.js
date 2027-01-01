// @generated wudysoft-api — /api/maker/qr (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/qr","name":"maker-qr","versions":[1,2,3,4,5,6,7,8],"params":["fmt","width","fg","bg","frame","logo","pattern","text","data","code","imagetype","eclevel","download","action","url","base64Image","shorturl","google_campaign","campaign_source","campaign_medium","campaign_content","campaign_name","ecc_level","width_pixels","dpi","file_type","finder_shape","finder_eye_shape","module_shape","alignment_outer_shape","alignment_inner_shape","module_color","canvas_color","finder_color","finder_eye_color","alignment_outer_color","alignment_inner_color","transparent_bg","gradient_type","gradient_color","center_element","logo_file_idfs_file","fill_element","background_image_file_idfs_file","name","idproject","note","type"],"required":[],"actions":["create","read"],"options":{"action":["create","read"]},"primary":"text","image":null,"title":"Qr"};

export default {
  name: "maker-qr",
  aliases: ["makerqr"],
  description: "Qr (API maker) · 8 versi",
  example: "maker-qr <text> --v 8",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
