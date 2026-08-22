export function createWorkingFile(
  baseData: any[],
  referenceData: {
    Lane?: any[];
    "Sort Codes"?: any[];
  }
) {
  console.log("========== IB PROCESSING STARTED ==========");

  console.log("Total Base Rows:", baseData.length);

  const laneData = referenceData?.Lane || [];
  const sortCodeData = referenceData?.["Sort Codes"] || [];

  console.log("Lane Rows:", laneData.length);
  console.log("Sort Codes Rows:", sortCodeData.length);

  // ==========================================
  // DEBUG
  // ==========================================

  console.log("BASE FIRST ROW:", baseData[0]);
  console.log("LANE FIRST ROW:", laneData[0]);
  console.log("SORT CODE FIRST ROW:", sortCodeData[0]);

  console.log(
    "BASE COLUMNS:",
    baseData.length > 0 ? Object.keys(baseData[0]) : []
  );

  console.log(
    "LANE COLUMNS:",
    laneData.length > 0 ? Object.keys(laneData[0]) : []
  );

  console.log(
    "SORT CODE COLUMNS:",
    sortCodeData.length > 0
      ? Object.keys(sortCodeData[0])
      : []
  );

  // ==========================================
  // LANE LOOKUP
  //
  // Google Sheet:
  // hub_name → Next Location
  // ==========================================

  const laneMap = new Map<string, any>();

  laneData.forEach((laneRow) => {
    const hubName = String(
      laneRow["hub_name"] ?? ""
    )
      .trim()
      .toLowerCase();

    if (hubName) {
      laneMap.set(hubName, laneRow);
    }
  });

  // ==========================================
  // SORT CODE LOOKUP
  //
  // Next Destination → Staging Zone / Cage
  // ==========================================

  const sortCodeMap = new Map<string, any>();

  sortCodeData.forEach((sortRow) => {
    const destination = String(
      sortRow["Next Destination"] ?? ""
    )
      .trim()
      .toLowerCase();

    if (destination) {
      sortCodeMap.set(destination, sortRow);
    }
  });

  // ==========================================
  // PROCESS BASE DATA
  // ==========================================

  const workingData = baseData.map((row) => {

    // ========================================
    // L - Type
    // ========================================

    let type = "";

    if (
      row["Manifest Type"] ===
      "Connecting DC to Bagging DC"
    ) {
      type = "ODC Bags";
    } else if (
      row["Manifest Type"] === "DC to DC"
    ) {
      type = "DSC Bags";
    } else if (
      row["Manifest Type"] ===
      "Origin DC to Hub"
    ) {
      type = "Sorting Bags";
    }

    // ========================================
    // BASE → LANE MATCH
    //
    // Base File:
    // Manifest destination
    //
    // Google Sheet Lane:
    // hub_name
    // ========================================

    const hubName = String(
      row["Manifest destination"] ?? ""
    )
      .trim()
      .toLowerCase();

    const laneRow = laneMap.get(hubName);

    // Debug first row
    if (baseData.indexOf(row) === 0) {
      console.log(
        "TEST BASE Manifest destination:",
        row["Manifest destination"]
      );

      console.log(
        "LANE MATCH:",
        laneRow
      );
    }

    // ========================================
    // M - Next Location
    // ========================================

    const nextLocation =
      laneRow?.["Next Location"] ?? "";

    // ========================================
    // NEXT LOCATION → SORT CODE
    // ========================================

    const destinationKey = String(
      nextLocation
    )
      .trim()
      .toLowerCase();

    const sortRow =
      sortCodeMap.get(destinationKey);

    // ========================================
    // N - Staging Zone
    // ========================================

    const stagingZone =
      sortRow?.["Staging Zone"] ?? "";

    // ========================================
    // O - Staging Cage
    // ========================================

    const stagingCage =
      sortRow?.["Staging Cage"] ?? "";

    // ========================================
    // P - Sort Code
    // ========================================

    let sortCode = "";

    if (
      stagingZone !== "" &&
      stagingCage !== ""
    ) {
      sortCode =
        `${stagingZone}${stagingCage}`.trim();
    }

    // ========================================
    // RETURN FINAL ROW
    // ========================================

    return {
      ...row,

      Type: type,

      "Next Location": nextLocation,

      "Staging Zone": stagingZone,

      "Staging Cage": stagingCage,

      "Sort Code": sortCode,
    };
  });

  console.log(
    "IB Processing Completed"
  );

  console.log(
    "Generated Rows:",
    workingData.length
  );

  console.log(
    "=========================================="
  );

  return workingData;
}