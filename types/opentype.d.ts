declare module "opentype.js" {
  export class Path {
    fill: string;
    toSVG(decimalPlaces?: number): string;
  }
  export class Font {
    getPath(text: string, x: number, y: number, fontSize: number): Path;
    getAdvanceWidth(text: string, fontSize: number): number;
  }
  export function loadSync(path: string): Font;
}
