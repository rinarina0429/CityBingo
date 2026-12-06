// 웹 사진은 문자열로 바꿔 여행 기록과 함께 AsyncStorage에 저장합니다.
export async function savePhoto(uri: string): Promise<string> {
  const response = await fetch(uri);
  if (!response.ok) throw new Error("선택한 사진을 읽을 수 없어요.");
  const blob = await response.blob();
  if (!blob.size || !blob.type.startsWith("image/"))
    throw new Error("이미지 파일을 선택해 주세요.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () =>
      reject(new Error("사진을 읽지 못했어요. 다시 선택해 주세요."));
    reader.readAsDataURL(blob);
  });
}
export async function loadPhoto(reference: string) {
  if (!reference.startsWith("data:image/"))
    throw new Error("이전에 저장한 웹 사진은 다시 첨부해 주세요.");
  return reference;
}
// 사진이 기록에 포함되므로 별도 파일 삭제나 임시 URL 해제가 필요 없습니다.
export async function removePhoto(_reference: string) {}
export function releasePhoto(_uri: string) {}
