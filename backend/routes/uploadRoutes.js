// put route api/upload, config and validation and stuff for multer

import path from "path";
import express from "express";
import multer from "multer";
import fs from "fs";
import { fileURLToPath } from "url";
import { protect, admin } from "../middleware/authMiddleware.js";
const router = express.Router();
const uploadsDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
fs.mkdirSync(uploadsDirectory, { recursive: true });

const storage = multer.diskStorage({
  // null means no error. add where to uplaod.
  // extname gets extension of filename.
  destination(req, file, cb) {
    cb(null, uploadsDirectory);
  },
  filename(req, file, cb) {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`
    );
  },
});

//  to validate type of image or extension.
function checkFileType(file, cb) {
  // matches file type.
  const filetypes = /\.(jpg|jpeg|png)$/i;
  const extname = filetypes.test(path.extname(file.originalname));

  // every file has mimetype.
  const mimetype = /^image\/(jpeg|png)$/i.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Only JPG and PNG images are allowed"));
  }
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

// pass in middleware
router.post("/", protect, admin, upload.single("image"), (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Image file is required");
  }
  res.send(`/uploads/${req.file.filename}`);
});

export default router;
