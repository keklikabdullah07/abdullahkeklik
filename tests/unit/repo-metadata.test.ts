import { enrichProjects, fetchRepoMetadata } from "@/services/repoMetadataService";
import type { Project } from "@/types/project";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const baseProject: Project = {
  id: "proj-test",
  title: "Test",
  slug: "test",
  category: "individual",
  source: "github",
  tagline: { tr: "tagline", en: "tagline", ku: "tagline" },
  description: { tr: "description", en: "description", ku: "description" },
  tags: ["Rust"],
  featured: true,
};

const publicGithub: Project = {
  ...baseProject,
  source: "github",
  githubUrl: "https://github.com/acme/engine",
  repoSlug: "acme/engine",
};

const publicGitlab: Project = {
  ...baseProject,
  source: "gitlab",
  gitlabUrl: "https://gitlab.com/acme/engine",
  repoSlug: "acme/engine",
};

const privateProject: Project = { ...baseProject, source: "private" };

let fetchMock: ReturnType<typeof vi.fn>;

/**
 * Zenginleştirmeyi ağ katmanına kadar açmak için test ortamı bayraklarını geçici olarak
 * devre dışı bırakır (vi.stubEnv, afterEach'de vi.unstubAllEnvs ile geri alınır).
 */
function enableRemoteFetch() {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VITEST", undefined);
  vi.stubEnv("DISABLE_REMOTE_REPO_FETCH", undefined);
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("repoMetadataService — ağ sınırları", () => {
  it("private kaynak için hiçbir fetch çağrısı yapmaz", async () => {
    enableRemoteFetch();
    const result = await fetchRepoMetadata({ ...privateProject, repoSlug: "acme/secret" });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("path-traversal içeren GitHub repoSlug reddedilir ve fetch çağrısı yapılmaz", async () => {
    enableRemoteFetch();

    for (const slug of ["../foo/bar", "acme/..", "../../etc/passwd", "acme/engine/extra"]) {
      const result = await fetchRepoMetadata({ ...publicGithub, repoSlug: slug });
      expect(result, `${slug} reddedilmeli`).toBeNull();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("repoSlug tanımlı değilse hiçbir fetch çağrısı yapmaz", async () => {
    enableRemoteFetch();
    const result = await fetchRepoMetadata({ ...publicGithub, repoSlug: undefined });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("DISABLE_REMOTE_REPO_FETCH=1 iken hiçbir fetch çağrısı yapmaz", async () => {
    enableRemoteFetch();
    vi.stubEnv("DISABLE_REMOTE_REPO_FETCH", "1");

    const result = await fetchRepoMetadata(publicGithub);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("birim testi ortamında (varsayılan) hiçbir fetch çağrısı yapmaz", async () => {
    const result = await fetchRepoMetadata(publicGithub);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });
});

describe("repoMetadataService — zarif geri dönüş", () => {
  it("ağ hatasında fırlatmaz ve null döner", async () => {
    enableRemoteFetch();
    fetchMock.mockRejectedValue(new Error("network down"));

    await expect(fetchRepoMetadata(publicGithub)).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("OK olmayan yanıtta fırlatmaz ve null döner", async () => {
    enableRemoteFetch();
    fetchMock.mockResolvedValue({ ok: false, status: 403, json: async () => ({}) });

    await expect(fetchRepoMetadata(publicGithub)).resolves.toBeNull();
  });

  it("bozuk JSON yanıtında fırlatmaz ve null döner", async () => {
    enableRemoteFetch();
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error("invalid json");
      },
    });

    await expect(fetchRepoMetadata(publicGitlab)).resolves.toBeNull();
  });

  it("başarılı GitHub yanıtı yalnızca boş alanları tamamlar", async () => {
    enableRemoteFetch();
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        stargazers_count: 42,
        language: "Rust",
        pushed_at: "2026-01-01T00:00:00Z",
      }),
    });

    const [enriched] = await enrichProjects([{ ...publicGithub, stars: 7 }]);

    expect(enriched.stars).toBe(7); // yerel veri korunur
    expect(enriched.language).toBe("Rust"); // boş alan tamamlanır
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.github.com/repos/acme/engine");
  });

  it("enrichProjects ağ başarısız olduğunda yerel proje verisini aynen döndürür", async () => {
    enableRemoteFetch();
    fetchMock.mockRejectedValue(new Error("offline"));

    const input = [publicGithub, privateProject];
    const output = await enrichProjects(input);

    expect(output).toHaveLength(2);
    expect(output[0]).toEqual(publicGithub);
    expect(output[1]).toEqual(privateProject);
  });

  it("GitLab uç noktası kodlanmış proje yolu kullanır", async () => {
    enableRemoteFetch();
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ star_count: 3, language: "TypeScript", last_activity_at: "2026-02-02" }),
    });

    const metadata = await fetchRepoMetadata({ ...publicGitlab, repoSlug: "acme/we CAN" });

    expect(metadata).toEqual({ stars: 3, language: "TypeScript", updatedAt: "2026-02-02" });
    expect(fetchMock.mock.calls[0][0]).toBe("https://gitlab.com/api/v4/projects/acme%2Fwe%20CAN");
  });
});
