export function cmsBinding(text:string,href?:string) {
  return JSON.stringify([{path:text,kind:"text"},...(href?[{path:href,kind:"href"}]:[])]);
}
export function cmsImage(path:string) { return JSON.stringify([{path,kind:"image"}]); }
