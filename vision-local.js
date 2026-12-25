import {FilesetResolver as Files, HandLandmarker as Hands} from './vendor/mediapipe/vision_bundle.mjs';
export const FilesetResolver={forVisionTasks:()=>Files.forVisionTasks(new URL('./vendor/mediapipe/wasm',import.meta.url).href)};
export const HandLandmarker={createFromOptions(files,options){
  options.baseOptions.modelAssetPath=new URL('./public/models/hand_landmarker.task',import.meta.url).href;
  return Hands.createFromOptions(files,options);
}};
