import { google } from "googleapis";
import path from "path";

const SERVICE_ACCOUNT_FILE = path.join(
  process.cwd(),
  "service-account.json"
);

const SPREADSHEET_ID =
  "1He8DLbhvZjLe64zJJwH1b151oiOQ4iavLVRagSbhx40";

export async function testGoogleSheetConnection() {
  const auth = new google.auth.GoogleAuth({
    keyFile: SERVICE_ACCOUNT_FILE,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const sheets = google.sheets({
    version: "v4",
    auth,
  });

  const response = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
  });

  return response.data.properties?.title;
}
export async function fetchIBReferenceData() {
  const apiUrl = process.env.NEXT_PUBLIC_IB_API_URL;

  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_IB_API_URL is not configured");
  }

  const response = await fetch(apiUrl, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `IB API request failed: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();

  return data;
}