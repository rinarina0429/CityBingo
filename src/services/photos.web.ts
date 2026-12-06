// 웹에서는 임시 blob URL 대신 IndexedDB에 사진을 보관합니다.
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("city-bingo-photos", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error(
          "사진 저장소를 열 수 없어요. 브라우저 저장 공간을 확인해 주세요.",
        ),
      );
  });
}
async function transaction<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    const request = work(tx.objectStore("photos"));
    tx.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(new Error("사진 저장에 실패했어요. 저장 공간을 확인해 주세요."));
    };
  });
}
export async function savePhoto(uri: string) {
  const response = await fetch(uri);
  if (!response.ok) throw new Error("선택한 사진을 읽을 수 없어요.");
  const blob = await response.blob();
  if (!blob.size || !blob.type.startsWith("image/"))
    throw new Error("이미지 파일을 선택해 주세요.");
  const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await transaction("readwrite", (store) => store.put(blob, key));
  return key;
}
export async function loadPhoto(reference: string) {
  const blob = await transaction("readonly", (store) => store.get(reference));
  if (!(blob instanceof Blob)) throw new Error("사진을 찾을 수 없어요.");
  return URL.createObjectURL(blob);
}
export async function removePhoto(reference: string) {
  await transaction("readwrite", (store) => store.delete(reference));
}
export function releasePhoto(uri: string) {
  URL.revokeObjectURL(uri);
}
