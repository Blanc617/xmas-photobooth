export type Screen = 'entrance' | 'shoot' | 'select' | 'print' | 'decorate';
export type Source = 'camera' | 'upload' | 'demo';
export type Ratio = '9:16' | '4:5';
export type Layout = '1' | '2' | 'both';

export interface Options {
  paperId: string;
  frameId: string;
  ratio: Ratio;
  layout: Layout;
  isBW: boolean;
  message: string;
  memo: string;
  rotation: 0 | 90 | 180 | 270;
}
