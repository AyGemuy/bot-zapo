// @generated wudysoft-api — /api/tools/imagetools (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/imagetools","name":"imagetools","params":["action","raw"],"required":["action"],"actions":["catalog","tools","search","tool_info","models","app_info","grayscale","invert","sepia","adjust","threshold","resize","crop","flip","rotate90","blur","border","circle_crop","pixelate","compress_png","png_to_bmp","png_to_ppm","average_color","palette","histogram","ascii","base64","hex_to_rgb","rgb_to_hex","contrast","gradient_svg","placeholder_svg"],"options":{"action":["catalog","tools","search","tool_info","models","app_info","grayscale","invert","sepia","adjust","threshold","resize","crop","flip","rotate90","blur","border","circle_crop","pixelate","compress_png","png_to_bmp","png_to_ppm","average_color","palette","histogram","ascii","base64","hex_to_rgb","rgb_to_hex","contrast","gradient_svg","placeholder_svg"]},"primary":null,"image":null,"title":"Imagetools","resp":["action"]};

export default {
  name: "imagetools",
  aliases: [],
  description: "Imagetools (API tools)",
  example: "imagetools",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
