import { memo } from 'react';
import { poseSvg } from '../data/poseArt';

/** 포즈 그림. 이름과 설명을 항상 글로 함께 보여주므로 스크린리더에서는 숨긴다. */
export default memo(function PoseArt({ id }: { id: number }) {
  return <div className="pose-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: poseSvg(id) }} />;
});
