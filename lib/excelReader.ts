import * as XLSX from "xlsx";
import Papa from "papaparse";

export function readExcel(
  file: File,
  readAllSheets: boolean = false
): Promise<any> {
  return new Promise((resolve, reject) => {
    // ==========================================
    // CSV FILE
    // ==========================================
    if (file.name.toLowerCase().endsWith(".csv")) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        worker: true,

        complete: (results) => {
          console.log(
            "CSV Rows:",
            results.data.length
          );

          resolve(results.data as any[]);
        },

        error: (error) => {
          reject(error);
        },
      });

      return;
    }

    // ==========================================
    // EXCEL FILE
    // ==========================================
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result as ArrayBuffer;

        const workbook = XLSX.read(data, {
          type: "array",
        });

        console.log(
          "Excel Sheets:",
          workbook.SheetNames
        );

        // ==========================================
        // BASE FILE
        // First Sheet Only
        // ==========================================
        if (!readAllSheets) {
          const sheetName =
            workbook.SheetNames[0];

          const worksheet =
            workbook.Sheets[sheetName];

          const json =
            XLSX.utils.sheet_to_json(
              worksheet,
              {
                defval: "",
                raw: false,
              }
            );

          console.log(
            "Excel Rows:",
            json.length
          );

          resolve(json);

          return;
        }

        // ==========================================
        // REFERENCE FILE
        // Read Lane + Sort Codes
        // ==========================================

        const laneWorksheet =
          workbook.Sheets["Lane"];

        const sortCodesWorksheet =
          workbook.Sheets["Sort Codes"];

        if (!laneWorksheet) {
          reject(
            new Error(
              'Reference file mein "Lane" sheet nahi mili.'
            )
          );

          return;
        }

        if (!sortCodesWorksheet) {
          reject(
            new Error(
              'Reference file mein "Sort Codes" sheet nahi mili.'
            )
          );

          return;
        }

        const laneData =
          XLSX.utils.sheet_to_json(
            laneWorksheet,
            {
              defval: "",
              raw: false,
            }
          );

        const sortCodesData =
          XLSX.utils.sheet_to_json(
            sortCodesWorksheet,
            {
              defval: "",
              raw: false,
            }
          );

        console.log(
          "Lane Rows:",
          laneData.length
        );

        console.log(
          "Sort Codes Rows:",
          sortCodesData.length
        );

        resolve({
          Lane: laneData,
          "Sort Codes": sortCodesData,
        });

      } catch (error) {
        console.error(
          "Excel reading error:",
          error
        );

        reject(error);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsArrayBuffer(file);
  });
}