import {
  resolveSignedUrl,
  signS3UrlsCached,
} from "../../../../services/aws-s3/sign-s3-urls.util";

export async function signJobProfilePictureMap(
  pictures: Map<string, string | null>
): Promise<Map<string, string | null>> {
  const signedUrls = await signS3UrlsCached([...pictures.values()]);
  const signed = new Map<string, string | null>();

  for (const [jobId, url] of pictures) {
    if (!url) {
      signed.set(jobId, null);
      continue;
    }
    signed.set(jobId, resolveSignedUrl(signedUrls, url) ?? url);
  }

  return signed;
}

export async function signJobCompanyPictures<
  T extends { companyProfilePicture: string | null },
>(jobs: T[]): Promise<T[]> {
  const signedUrls = await signS3UrlsCached(
    jobs.map((job) => job.companyProfilePicture)
  );
  return jobs.map((job) => {
    const url = job.companyProfilePicture;
    if (!url) {
      return job;
    }
    return {
      ...job,
      companyProfilePicture: resolveSignedUrl(signedUrls, url) ?? url,
    };
  });
}
