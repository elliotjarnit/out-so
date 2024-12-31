import { S3Client } from "@aws-sdk/client-s3";
const runtimeConfig = useRuntimeConfig();

export const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: runtimeConfig.private.awsKey,
    secretAccessKey: runtimeConfig.private.awsSecret,
  },
});
