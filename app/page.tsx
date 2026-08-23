"use client";

import { useEffect, useState } from "react";
import UploadCard from "@/components/UploadCard";
import { createWorkingFile } from "@/lib/createWorkingFile";
import {
  createTypeSummary,
  createTop6HubSummary,
} from "@/lib/createSummaryReport";
import { downloadCSV } from "@/lib/downloadCSV";

export default function Home() {
  const [baseData, setBaseData] = useState<any[]>([]);

  const [referenceData, setReferenceData] = useState<any>({
    Lane: [],
    "Sort Codes": [],
  });

  const [workingData, setWorkingData] = useState<any[]>([]);

  const [typeSummary, setTypeSummary] = useState<any[]>([]);
  const [top6HubSummary, setTop6HubSummary] = useState<any[]>([]);
  const [sortCodeSummary, setSortCodeSummary] = useState<any[]>([]);

  const [loadingReference, setLoadingReference] = useState(true);

  // ==========================================
  // LOAD REFERENCE DATA
  // ==========================================

  useEffect(() => {
    const loadReferenceData = async () => {
      try {
        setLoadingReference(true);

        console.log(
          "Loading IB Reference Data from Google Sheet..."
        );

        const response = await fetch(
          "/api/reference-data"
        );

        if (!response.ok) {
          throw new Error(
            `Reference API failed with status ${response.status}`
          );
        }

        const data = await response.json();

        console.log(
          "Google Sheet Reference Data:",
          data
        );

        console.log(
          "Lane Rows:",
          data?.Lane?.length || 0
        );

        console.log(
          "Sort Codes Rows:",
          data?.["Sort Codes"]?.length || 0
        );

        setReferenceData({
          Lane: data?.Lane || [],
          "Sort Codes":
            data?.["Sort Codes"] || [],
        });
      } catch (error) {
        console.error(
          "IB Reference API Error:",
          error
        );

        alert(
          "Google Sheet Reference Data load nahi ho paya. Please check API."
        );
      } finally {
        setLoadingReference(false);
      }
    };

    loadReferenceData();
  }, []);

  // ==========================================
  // BASE FILE UPLOAD
  // ==========================================

  const handleFileLoaded = (
    fileType: string,
    data: any,
    fileName: string
  ) => {
    console.log(
      "File Loaded:",
      fileName
    );

    console.log(
      "File Type:",
      fileType
    );

    if (fileType === "base") {
      console.log(
        "Base Rows:",
        data.length
      );

      setBaseData(data);

      // Clear previous generated data
      setWorkingData([]);

      // Clear previous summaries
      setTypeSummary([]);
      setTop6HubSummary([]);
      setSortCodeSummary([]);
    }
  };

  // ==========================================
  // GENERATE IB DATA
  // ==========================================

  const generateDashboard = () => {
    if (baseData.length === 0) {
      alert(
        "Please upload Base File first."
      );
      return;
    }

    if (loadingReference) {
      alert(
        "Google Sheet Reference Data is still loading. Please wait."
      );
      return;
    }

    if (
      !referenceData ||
      !referenceData.Lane ||
      !referenceData["Sort Codes"] ||
      referenceData.Lane.length === 0 ||
      referenceData["Sort Codes"].length === 0
    ) {
      alert(
        "Google Sheet se Lane / Sort Codes data load nahi hua."
      );
      return;
    }

    try {
      console.time(
        "IB Processing"
      );

      // Create Working Data
      const generatedData =
        createWorkingFile(
          baseData,
          referenceData
        );

      console.timeEnd(
        "IB Processing"
      );

      // Save Working Data
      setWorkingData(
        generatedData
      );

      // ========================================
      // CREATE SUMMARY REPORTS
      // ========================================

      const typeSummaryData =
        createTypeSummary(
          generatedData
        );

      const top6HubSummaryData =
        createTop6HubSummary(
          generatedData
        );

      // Save Summary Data
setTypeSummary(
  typeSummaryData
);

setTop6HubSummary(
  top6HubSummaryData
);

// ========================================
// 4TH SUMMARY - SORT CODE
// ========================================

// ========================================
// 4TH SUMMARY - REMAINING DATA SORT CODE
// ========================================

// Top 6 Hubs ke naam
const top6Locations = new Set(
  top6HubSummaryData.map(
    (item: any) =>
      String(
        item.nextLocation ?? ""
      ).trim()
  )
);

// Top 6 Hubs ko hata kar remaining data
const remainingData =
  generatedData.filter(
    (row: any) => {

      const nextLocation =
        String(
          row["Next Location"] ?? ""
        ).trim();

      return !top6Locations.has(
        nextLocation
      );
    }
  );

// Remaining Data ka Sort Code Summary
const sortCodeSummaryData =
  Object.entries(
    remainingData.reduce(
      (
        acc: Record<string, number>,
        row: any
      ) => {

        const sortCode =
          String(
            row["Sort Code"] ?? ""
          ).trim();

        const key =
          sortCode === ""
            ? "(blank)"
            : sortCode;

        acc[key] =
          (acc[key] || 0) + 1;

        return acc;

      },
      {}
    )
  )
    .map(
      ([sortCode, count]) => ({
        sortCode,
        count,
      })
    )
    .sort(
      (a, b) =>
        Number(b.count) -
        Number(a.count)
    );

setSortCodeSummary(
  sortCodeSummaryData
);

console.log(
  "Total Generated Data:",
  generatedData.length
);

console.log(
  "Top 6 Hub Data:",
  top6HubSummaryData
);

console.log(
  "Remaining Data:",
  remainingData.length
);

console.log(
  "4th Sort Code Summary:",
  sortCodeSummaryData
);
      // Debug
      console.log(
        "Type Summary:",
        typeSummaryData
      );

      console.log(
        "Top 6 Hub Summary:",
        top6HubSummaryData
      );

      alert(
        "IB Working File Generated Successfully."
      );
    } catch (error) {
      console.error(
        "IB Processing Error:",
        error
      );

      alert(
        "Error while processing the Base File."
      );
    }
  };

  // ==========================================
  // DOWNLOAD GENERATED DATA
  // ==========================================

  const downloadWorkingFile = () => {
    if (workingData.length === 0) {
      alert(
        "Please Generate IB Data First."
      );
      return;
    }

    downloadCSV(
      workingData,
      "IB_Working_File.csv"
    );
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-100">

      {/* ====================================== */}
      {/* HEADER */}
      {/* ====================================== */}

      <header className="bg-indigo-700 text-white shadow-lg">

        <div className="max-w-7xl mx-auto px-6 py-5">

          <h1 className="text-3xl font-bold">
            SHADOWFAX IB Dashboard
          </h1>

          <p className="text-indigo-100 mt-1">
            Inbound Operations Dashboard
          </p>

        </div>

      </header>

      <section className="max-w-7xl mx-auto px-6 mt-8">

        {/* ====================================== */}
        {/* UPLOAD SECTION */}
        {/* ====================================== */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Base File */}

          <UploadCard
            title="📂 IB Base File"
            buttonText="Upload Base File"
            color="bg-indigo-600 hover:bg-indigo-700"
            fileType="base"
            onFileLoaded={
              handleFileLoaded
            }
          />

          {/* Reference Data */}

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-lg font-bold text-gray-700 mb-4">
              📊 IB Reference Data
            </h2>

            {loadingReference ? (

              <div className="text-yellow-600">
                ⏳ Loading Lane & Sort Codes from Google Sheet...
              </div>

            ) : referenceData.Lane.length > 0 &&
              referenceData[
                "Sort Codes"
              ].length > 0 ? (

              <div className="space-y-2">

                <div className="text-green-600 font-semibold">
                  ✅ Google Sheet Connected
                </div>

                <div className="text-gray-600">

                  Lane Records:{" "}

                  <span className="font-bold">
                    {
                      referenceData.Lane
                        .length
                    }
                  </span>

                </div>

                <div className="text-gray-600">

                  Sort Code Records:{" "}

                  <span className="font-bold">
                    {
                      referenceData[
                        "Sort Codes"
                      ].length
                    }
                  </span>

                </div>

              </div>

            ) : (

              <div className="text-red-600">
                ❌ Reference Data not available
              </div>

            )}

          </div>

        </div>

        {/* ====================================== */}
        {/* ACTION BUTTONS */}
        {/* ====================================== */}

        <div className="mt-8 flex justify-center gap-5">

          <button
            onClick={
              generateDashboard
            }
            className="bg-black text-white px-8 py-4 rounded-xl text-lg hover:bg-gray-800"
          >
            🔄 Generate IB Data
          </button>

          <button
            onClick={
              downloadWorkingFile
            }
            className="bg-green-600 text-white px-8 py-4 rounded-xl text-lg hover:bg-green-700"
          >
            ⬇ Download IB Data
          </button>

        </div>

        {/* ====================================== */}
        {/* BASIC SUMMARY CARDS */}
        {/* ====================================== */}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10">

          {/* Base Rows */}

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-gray-500">
              Base Rows
            </h2>

            <p className="text-3xl font-bold">
              {baseData.length}
            </p>

          </div>

          {/* Lane Rows */}

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-gray-500">
              Lane Rows
            </h2>

            <p className="text-3xl font-bold">
              {
                referenceData.Lane
                  .length
              }
            </p>

          </div>

          {/* Sort Code Rows */}

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-gray-500">
              Sort Code Rows
            </h2>

            <p className="text-3xl font-bold">
              {
                referenceData[
                  "Sort Codes"
                ].length
              }
            </p>

          </div>

          {/* Generated Rows */}

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-gray-500">
              Generated Rows
            </h2>

            <p className="text-3xl font-bold">
              {workingData.length}
            </p>

          </div>

        </div>

        {/* ====================================== */}
        {/* IB SUMMARY REPORTS */}
        {/* ====================================== */}

        {workingData.length > 0 && (

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {/* ================================== */}
            {/* 1ST SUMMARY - TYPE WISE */}
            {/* ================================== */}

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-indigo-100">

              {/* Summary Header */}

              <div className="bg-indigo-600 px-6 py-4">

                <h2 className="text-xl font-extrabold text-white">
                  1st Summary — Type-wise
                </h2>

              </div>

              {/* Summary Table */}

              <div className="p-6">

                <div className="overflow-x-auto">

                  <table className="w-full border-collapse text-sm">

                    <thead className="bg-indigo-50">

                      <tr>

                        <th className="border border-indigo-200 p-3 text-left font-extrabold text-indigo-800">
                          Type
                        </th>

                        <th className="border border-indigo-200 p-3 text-right font-extrabold text-indigo-800">
                          Count of Type
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {typeSummary.map(
                        (
                          item,
                          index
                        ) => (

                          <tr
                            key={index}
                            className="hover:bg-indigo-50"
                          >

                            <td className="border border-gray-200 p-3 font-medium text-gray-700">
                              {item.type}
                            </td>

                            <td className="border border-gray-200 p-3 text-right font-bold text-indigo-700">
                              {item.count}
                            </td>

                          </tr>

                        )
                      )}

                      {/* Grand Total */}

                      <tr className="bg-indigo-100 font-extrabold">

                        <td className="border border-indigo-200 p-3 text-indigo-900">
                          Grand Total
                        </td>

                        <td className="border border-indigo-200 p-3 text-right text-indigo-900">
                          {
                            workingData.length
                          }
                        </td>

                      </tr>

                    </tbody>

                  </table>

                </div>

              </div>

            </div>


            {/* ================================== */}
            {/* 2ND SUMMARY - TOP 6 HUBS */}
            {/* ================================== */}

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-emerald-100">

              {/* Summary Header */}

              <div className="bg-emerald-600 px-6 py-4">

                <h2 className="text-xl font-extrabold text-white">
                  2nd Summary — Top 6 Hubs
                </h2>

              </div>

              {/* Summary Table */}

              <div className="p-6">

                <div className="overflow-x-auto">

                  <table className="w-full border-collapse text-sm">

                    <thead className="bg-emerald-50">

                      <tr>

                        <th className="border border-emerald-200 p-3 text-left font-extrabold text-emerald-800">
                          Next Location
                        </th>

                        <th className="border border-emerald-200 p-3 text-right font-extrabold text-emerald-800">
                          Count of Type
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {top6HubSummary.map(
                        (
                          item,
                          index
                        ) => (

                          <tr
                            key={index}
                            className="hover:bg-emerald-50"
                          >

                            <td className="border border-gray-200 p-3 font-medium text-gray-700">
                              {
                                item.nextLocation
                              }
                            </td>

                            <td className="border border-gray-200 p-3 text-right font-bold text-emerald-700">
                              {item.count}
                            </td>

                          </tr>

                        )
                      )}

                    </tbody>

                  </table>

                </div>

              </div>

            </div>
            {/* ================================== */}
            {/* 3RD SUMMARY*/}
            {/* ================================== */}

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-orange-100">

              <div className="bg-orange-600 px-6 py-4">

                <h2 className="text-xl font-extrabold text-white">
                  3rd Summary
                </h2>

              </div>

              <div className="p-6">

                <div className="overflow-x-auto">

                  <table className="w-full border-collapse text-sm">

                    <thead className="bg-orange-50">

                      <tr>

                        <th className="border border-orange-200 p-3 text-left font-extrabold text-orange-800">
                          MTLB Summary
                        </th>

                        <th className="border border-orange-200 p-3 text-right font-extrabold text-orange-800">
                          Count
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {/* Grand Total */}

                      <tr className="bg-orange-100 font-extrabold">

                        <td className="border border-orange-200 p-3 text-orange-900">
                          Grand Total
                        </td>

                        <td className="border border-orange-200 p-3 text-right text-orange-900">
                          {workingData.length}
                        </td>

                      </tr>


                      {/* Top 6 Lanes Count */}

                      <tr className="hover:bg-orange-50">

                        <td className="border border-gray-200 p-3 font-medium text-gray-700">
                          Top 6 Lanes Count
                        </td>

                        <td className="border border-gray-200 p-3 text-right font-bold text-orange-700">

                          {
                            top6HubSummary.reduce(
                              (total, item) =>
                                total + Number(item.count || 0),
                              0
                            )
                          }

                        </td>

                      </tr>


                      {/* Remaining Numbers */}

                      <tr className="bg-orange-50 font-extrabold">

                        <td className="border border-orange-200 p-3 text-orange-900">
                          Remaining Numbers
                        </td>

                        <td className="border border-orange-200 p-3 text-right text-orange-900">

                          {
                            workingData.length -
                            top6HubSummary.reduce(
                              (total, item) =>
                                total + Number(item.count || 0),
                              0
                            )
                          }

                        </td>

                      </tr>

                    </tbody>

                  </table>

                </div>

              </div>

            </div>


            {/* ================================== */}
            {/* 4TH SUMMARY - SORT CODE */}
            {/* ================================== */}

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-purple-100">

              <div className="bg-purple-600 px-6 py-4">

                <h2 className="text-xl font-extrabold text-white">
                  4th Summary — Sort Code
                </h2>

              </div>

              <div className="p-6">

                <div className="overflow-x-auto">

                  <table className="w-full border-collapse text-sm">

                    <thead className="bg-purple-50">

                      <tr>

                        <th className="border border-purple-200 p-3 text-left font-extrabold text-purple-800">
                          Sort Code
                        </th>

                        <th className="border border-purple-200 p-3 text-right font-extrabold text-purple-800">
                          Count of Sort Code
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {sortCodeSummary.map(
                        (item, index) => (

                          <tr
                            key={index}
                            className="hover:bg-purple-50"
                          >

                            <td className="border border-gray-200 p-3 font-medium text-gray-700">
                              {item.sortCode}
                            </td>

                            <td className="border border-gray-200 p-3 text-right font-bold text-purple-700">
                              {item.count}
                            </td>

                          </tr>

                        )
                      )}

                      <tr className="bg-purple-100 font-extrabold">

                        <td className="border border-purple-200 p-3 text-purple-900">
                          Grand Total
                        </td>

                        <td className="border border-purple-200 p-3 text-right text-purple-900">
                          {workingData.length}
                        </td>

                      </tr>

                    </tbody>

                  </table>

                </div>

              </div>

            </div>


          </div>

        )}

        {/* ====================================== */}
        {/* IB WORKING FILE PREVIEW */}
        {/* ====================================== */}

        {workingData.length > 0 && (

          <div className="bg-white rounded-xl shadow p-6 mt-10">

            <h2 className="text-xl font-bold mb-5">
              IB Working File Preview
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full border text-sm">

                <thead className="bg-gray-100">

                  <tr>

                    {Object.keys(
                      workingData[0]
                    ).map(
                      (column) => (

                        <th
                          key={column}
                          className="border p-2 whitespace-nowrap"
                        >
                          {column}
                        </th>

                      )
                    )}

                  </tr>

                </thead>

                <tbody>

                  {workingData
                    .slice(0, 20)
                    .map(
                      (
                        row,
                        index
                      ) => (

                        <tr
                          key={index}
                        >

                          {Object.keys(
                            workingData[0]
                          ).map(
                            (column) => (

                              <td
                                key={column}
                                className="border p-2 whitespace-nowrap"
                              >
                                {
                                  row[
                                    column
                                  ]
                                }
                              </td>

                            )
                          )}

                        </tr>

                      )
                    )}

                </tbody>

              </table>

            </div>

          </div>

        )}

      </section>

    </main>
  );
}