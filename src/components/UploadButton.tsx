import { useRef } from 'react';

interface Props {
  className?: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

export default function UploadButton({ className = 'btn btn-secondary', disabled, onFiles }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => input.current?.click()}>
        사진 올려서 만들기
      </button>
      <input
        ref={input} type="file" accept="image/*" multiple hidden aria-label="사진 4장 또는 8장 고르기"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = ''; // 같은 사진을 다시 골라도 동작하게
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}
