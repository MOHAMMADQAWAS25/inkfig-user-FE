import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ArtworkThumbnail } from "../src/features/works/ArtworkThumbnail";
import { requestJson } from "../src/api/httpClient";

vi.mock("../src/api/httpClient", () => ({ mainApiBaseUrl: "/api", requestJson: vi.fn() }));
afterEach(() => {cleanup(); vi.resetAllMocks();});

it.each([
  [{workId:"w"}, "/works/w"],
  [{workId:"w", exhibitionId:"e"}, "/works/w?exhibition_id=e"],
  [{workId:"w", exhibitionId:"e", submissionId:"s", scope:"mine" as const}, "/exhibitions/e/submissions/s/artwork?scope=mine"],
  [{workId:"w", exhibitionId:"e", submissionId:"s", scope:"manage" as const}, "/exhibitions/e/submissions/s/artwork?scope=manage"],
] as const)("renews only the failed card with its original access context %s", async (mediaRef, path) => {
  vi.mocked(requestJson).mockResolvedValue({data:{work_id:"w",image_url:"/new?token=b",
    media:{sizes:[{w:236,url:"/new-small?token=b"}]}}} as never);
  const {container} = render(<ArtworkThumbnail mediaRef={mediaRef} src="/old?X-Amz-Signature=a"
    variants={[{w:236,url:"/old-small"}]} sizes="100px" title="art" failureLabel="error"/>);
  expect(requestJson).not.toHaveBeenCalled();
  const image = container.querySelector("img")!;
  fireEvent.error(image);
  await waitFor(()=>expect(image.srcset).toContain("/new-small?token=b"));
  expect(image.style.visibility).toBe("hidden");
  fireEvent.load(image);
  expect(image.style.visibility).toBe("");
  expect(requestJson).toHaveBeenCalledWith("/api","GET",path);
  fireEvent.error(image);
  expect(requestJson).toHaveBeenCalledTimes(1);
});
it("does not issue links after authorization is lost",async()=>{
  vi.mocked(requestJson).mockRejectedValue(new Error("403"));
  const {container}=render(<ArtworkThumbnail mediaRef={{workId:"w"}} src="/old?token=a" title="art" failureLabel="error"/>);
  fireEvent.error(container.querySelector("img")!);
  await waitFor(()=>expect(container.querySelector("img")).toBeNull());
  expect(requestJson).toHaveBeenCalledTimes(1);
});
