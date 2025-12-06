import base64 from 'base-64';

const CLIENT_ID = 'AaShpVYxJzLEf_vzFx45JA-tTx5oIbi2ex2RXen4UbTs5C2qCTxMDy4yGn3P_OiyX3eXsJt6etG8liv3'; 
const SECRET_KEY = 'EGIvvr__BpCSO55bQ30N1C7uIcSuNPl-U79X2q1XGRiHmZRkKS9op1fVhJeB-zW1HjVlOQhQaHyk4EF9';

const BASE_URL = 'https://api-m.sandbox.paypal.com';

const getAccessToken = async () => {
  const credentials = base64.encode(`${CLIENT_ID}:${SECRET_KEY}`);
  try {
    const response = await fetch(`${BASE_URL}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: 'grant_type=client_credentials',
    });
    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error('Lỗi lấy Token PayPal:', error);
    return null;
  }
};

export const createPayPalOrder = async (amount: number) => {
  const token = await getAccessToken();
  if (!token) return null;

  const amountUSD = (amount / 25000).toFixed(2); 

  const orderDetail = {
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: 'USD',
          value: amountUSD,
        },
      },
    ],
    application_context: {
      return_url: 'https://example.com/return',
      cancel_url: 'https://example.com/cancel',
    },
  };

  try {
    const response = await fetch(`${BASE_URL}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(orderDetail),
    });

    const data = await response.json();
    return data; 
  } catch (error) {
    console.error('Lỗi tạo Order PayPal:', error);
    return null;
  }
};

export const capturePayPalOrder = async (orderId: string) => {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const response = await fetch(`${BASE_URL}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Lỗi capture Order PayPal:', error);
    return null;
  }
};