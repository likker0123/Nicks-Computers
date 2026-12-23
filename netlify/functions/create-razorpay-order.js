/* ==============================================================
   NETLIFY FUNCTION: CREATE RAZORPAY ORDER
   Reads RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET from environment variables.
   Never expose RAZORPAY_KEY_SECRET to frontend code.
   ============================================================== */

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method Not Allowed" }) };
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Razorpay environment variables are not configured on the server." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const amountInPaise = Math.round(Number(body.amountInPaise));

    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid order amount (minimum ₹1)." })
      };
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = `nicks_${Date.now()}`;

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt,
        notes: {
          customer_name: String(body.customerName || "").slice(0, 80),
          customer_phone: String(body.customerPhone || "").slice(0, 20),
          items_summary: String(body.itemsSummary || "").slice(0, 240)
        }
      })
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      return {
        statusCode: rzpRes.status,
        headers,
        body: JSON.stringify({ error: data.error?.description || "Failed to create Razorpay order." })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        orderId: data.id,
        amount: data.amount,
        currency: data.currency,
        keyId
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Server error while creating order." })
    };
  }
};
