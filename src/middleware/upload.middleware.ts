import multer from "multer";
import AppError from "../utils/appError";
import httpStatus from "http-status";

const storage = multer.memoryStorage();

const fileFilter: multer.Options["fileFilter"] = (req, file, callback) => {
  if (!file.mimetype.startsWith("image/")) {
    return callback(
      new AppError(httpStatus.BAD_REQUEST, "Only image files are allowed"),
    );
  }

  callback(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});
