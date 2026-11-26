import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "../../config/s3.js";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../../config/env.js";




export const uploadPdf = async(key: string, body: Buffer) => {
    await s3Client.send(
        new PutObjectCommand({
            Bucket: env.AWS_S3_BUCKET,
            Key: key,
            Body: body,
            ContentType: 'application/pdf'
        })
    );

    return {key, size: body.length}
}



export const getPdfDownloadUrl = async(key: string,  fileName: string, expiresIn = 60 * 60 * 24) => {
    return getSignedUrl(
        s3Client,
        new GetObjectCommand({
            Bucket: env.AWS_S3_BUCKET,
            Key: key,
            ResponseContentDisposition: `attachment; filename="${fileName}"`,
        }),
        { expiresIn }
    );
}