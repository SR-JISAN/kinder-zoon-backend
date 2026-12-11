import { cloudinary } from "../lib/cloudinery";

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
}

export const uploadProfileImage = (
  buffer: Buffer,
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "kinder-zoon/profiles",
        resource_type: "image",
        transformation: [
          {
            width: 500,
            height: 500,
            crop: "limit",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error("Image upload failed"));
        }

        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
        });
      },
    );

    uploadStream.end(buffer);
  });
};

export const deleteProfileImage = async (publicId: string) => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });
};
