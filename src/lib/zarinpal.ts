type RequestOk = { ok: true; authority: string; redirectUrl: string };
type RequestFail = { ok: false; code?: number; message: string };
type VerifyOk = { ok: true; refId: string; cardPan?: string };
type VerifyFail = { ok: false; code?: number; message: string };

const isSandbox = process.env.ZARINPAL_SANDBOX === "1";
const API_BASE = isSandbox
  ? "https://sandbox.zarinpal.com"
  : "https://api.zarinpal.com";
const GATEWAY_BASE = isSandbox
  ? "https://sandbox.zarinpal.com"
  : "https://www.zarinpal.com";

export async function zarinpalRequest(params: {
  amountRial: number;
  description: string;
  callbackUrl: string;
  mobile?: string;
  email?: string;
}): Promise<RequestOk | RequestFail> {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID || "";
  if (!merchantId) return { ok: false, message: "Merchant ID تنظیم نشده" };

  try {
    const res = await fetch(`${API_BASE}/pg/v4/payment/request.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: params.amountRial,
        description: params.description,
        callback_url: params.callbackUrl,
        metadata: {
          ...(params.mobile ? { mobile: params.mobile } : {}),
          ...(params.email ? { email: params.email } : {}),
        },
      }),
      cache: "no-store",
    });

    const json: any = await res.json();
    const data = json?.data;
    if (data?.code === 100 && data?.authority) {
      return {
        ok: true,
        authority: data.authority,
        redirectUrl: `${GATEWAY_BASE}/pg/StartPay/${data.authority}`,
      };
    }
    return {
      ok: false,
      code: data?.code,
      message: data?.message || "خطا در درخواست پرداخت",
    };
  } catch (err) {
    console.error("ZARINPAL_REQUEST_ERROR:", err);
    return { ok: false, message: "خطا در ارتباط با زرین‌پال" };
  }
}

export async function zarinpalVerify(params: {
  authority: string;
  amountRial: number;
}): Promise<VerifyOk | VerifyFail> {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID || "";
  if (!merchantId) return { ok: false, message: "Merchant ID تنظیم نشده" };

  try {
    const res = await fetch(`${API_BASE}/pg/v4/payment/verify.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: params.amountRial,
        authority: params.authority,
      }),
      cache: "no-store",
    });

    const json: any = await res.json();
    const data = json?.data;
    // 100 = success, 101 = already verified (idempotent)
    if (data?.code === 100 || data?.code === 101) {
      return {
        ok: true,
        refId: String(data.ref_id ?? ""),
        cardPan: data.card_pan,
      };
    }
    return {
      ok: false,
      code: data?.code,
      message: data?.message || "تأیید پرداخت ناموفق",
    };
  } catch (err) {
    console.error("ZARINPAL_VERIFY_ERROR:", err);
    return { ok: false, message: "خطا در تأیید پرداخت" };
  }
}
