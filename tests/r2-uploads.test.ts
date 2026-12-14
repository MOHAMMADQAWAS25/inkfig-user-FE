import { afterEach, expect, it, vi } from "vitest";
import { requestJson } from "../src/api/httpClient";
import { prepareExhibitionLogo, uploadBanner } from "../src/features/exhibitions/exhibitionApi";
import { putAvatarFile } from "../src/features/profile/profileAvatarUpload";

vi.mock("../src/api/httpClient", () => ({ mainApiBaseUrl: "/main", userApiBaseUrl: "/user", requestJson: vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks(); });

it.each(["avatar", "logo", "banner"])("uses the signed PUT as issued for %s", async (kind) => {
  const upload = {object_path:"x", upload_token:"r2", upload_url:"https://storage.invalid/uploads/x?X-Amz-Signature=test"};
  const file = new File(["x"], "photo.png", {type:"image/png"});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ok:true}));
  vi.mocked(requestJson).mockResolvedValue({data:upload} as never);
  if (kind === "avatar") await putAvatarFile(upload, file);
  if (kind === "logo") await prepareExhibitionLogo(file);
  if (kind === "banner") await uploadBanner("e", file);
  expect(fetch).toHaveBeenCalledExactlyOnceWith(upload.upload_url, {
    method:"PUT", headers: {"Content-Type":"image/png"}, body:file,
  });
});

it("keeps the legacy multipart upload until cutover", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ok:true}));
  vi.mocked(requestJson).mockResolvedValue({data:{object_path:"x",upload_url:"/signed?token=a"}} as never);
  await prepareExhibitionLogo(new File(["x"], "photo.png", {type:"image/png"}));
  expect(fetch).toHaveBeenCalledWith("/signed?token=a", {
    method:"PUT", headers: {"x-upsert":"false"}, body:expect.any(FormData),
  });
});
