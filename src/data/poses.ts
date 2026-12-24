export interface Pose {
  id: number;
  name: string;
  description: string;
}

export const poses: Pose[] = [
  { id: 1, name: '첫눈 발견', description: '손바닥을 펴고 위를 올려다보기' },
  { id: 2, name: '브이', description: '손가락으로 V 하기' },
  { id: 3, name: '호호', description: '두 손을 모아 입김 불기' },
  { id: 4, name: '손하트', description: '엄지와 검지로 작은 하트 만들기' },
  { id: 5, name: '볼콕', description: '양 볼에 검지 콕 찌르기' },
  { id: 6, name: '꽃받침', description: '두 손으로 얼굴 받치기' },
  { id: 7, name: '볼하트', description: '볼 옆에 손가락으로 하트 만들기' },
  { id: 8, name: '함께 하트', description: '두 팔로 큰 하트 만들기' },
];
