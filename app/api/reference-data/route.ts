export async function GET() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_IB_API_URL;

    if (!apiUrl) {
      return Response.json(
        {
          error: "NEXT_PUBLIC_IB_API_URL is not configured",
        },
        { status: 500 }
      );
    }

    const response = await fetch(apiUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      return Response.json(
        {
          error: `Google Apps Script API failed: ${response.status} ${response.statusText}`,
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    return Response.json(data);
  } catch (error) {
    console.error("Reference Data API Error:", error);

    return Response.json(
      {
        error: "Failed to fetch IB Reference Data",
      },
      { status: 500 }
    );
  }
}