import { Directory, File, Paths } from "expo-file-system";

const directory = () => new Directory(Paths.document, "city-bingo-photos");
export async function savePhoto(uri: string): Promise<string> {
  const folder = directory();
  await folder.create({ intermediates: true, idempotent: true });
  const source = new File(uri);
  const extension =
    source.extension && source.extension.length < 10
      ? source.extension
      : ".jpg";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`;
  const destination = new File(folder, name);
  await source.copy(destination);
  if (!destination.exists || destination.size === 0)
    throw new Error("사진을 저장하지 못했어요. 다시 선택해 주세요.");
  // 문서 폴더의 절대 경로는 iOS 업데이트 후 달라질 수 있어 파일명만 보관합니다.
  return name;
}
export async function loadPhoto(reference: string) {
  return new File(directory(), reference).uri;
}
export async function removePhoto(reference: string) {
  const file = new File(directory(), reference);
  if (file.exists) await file.delete();
}
export function releasePhoto(_uri: string) {}
