
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {},
  token?: string
) => {
  const url = `${API_URL}${endpoint}`;

  console.log("API Request URL:", url);

  let response: Response;

  try {
    console.log("API endpoint:", endpoint);
    console.log("Token received:", Boolean(token));
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch (error) {
    console.error("Network connection error:", error);

    throw new Error(
      `Cannot connect to the backend. Check whether the server is running at ${API_URL}`
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};
