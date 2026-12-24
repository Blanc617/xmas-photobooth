export interface Pose {
  id: number;
  name: string;
  description: string;
}

export const poses: Pose[] = [
  { id: 1, name: '첫눈 발견', description: '손바닥을 펴고 위를 올려다보기' },
  { id: 2, name: '루돌프', description: '손으로 머리 위에 뿔 만들기' },
  { id: 3, name: '호호', description: '두 손을 모아 입김 불기' },
  { id: 4, name: '선물 줘', description: '두 손을 카메라로 내밀기' },
  { id: 5, name: '비밀이야', description: '검지를 입술에 대기' },
  { id: 6, name: '꽃받침', description: '두 손으로 얼굴 받치기' },
  { id: 7, name: '건배', description: '컵을 든 것처럼 손 들기' },
  { id: 8, name: '하트', description: '손으로 하트 만들고 활짝 웃기' },
];
