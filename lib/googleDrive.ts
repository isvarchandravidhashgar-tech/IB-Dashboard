import { google } from "googleapis";
import path from "path";

const SERVICE_ACCOUNT_FILE = path.join(
  process.cwd(),
  "service-account.json"
);

const auth = new google.auth.GoogleAuth({
  keyFile: SERVICE_ACCOUNT_FILE,
  scopes: [
    "https://www.googleapis.com/auth/drive"
  ],
});

const drive = google.drive({
  version: "v3",
  auth,
});

export async function testGoogleDriveConnection() {
  const response = await drive.files.list({
    pageSize: 10,
    fields: "files(id, name, mimeType)",
  });

  return response.data.files || [];
}