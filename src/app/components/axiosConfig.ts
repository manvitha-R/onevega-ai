// axiosConfig.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

const axiosInstance = axios.create({
  baseURL: 'https://gbusiness-be-35486280762.us-central1.run.app/', // Your base URL here
  timeout: 10000,
});

// Default API key for all requests
const API_KEY = "xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp";

/**
 * Utility function to make GET requests with consistent configuration
 * @param url - The endpoint URL (without the base URL)
 * @param params - URL parameters to include in the request
 * @param customConfig - Additional axios config options
 * @returns Promise with the response
 */
const get = async <T = any>(
  url: string, 
  params: Record<string, any> = {}, 
  customConfig: AxiosRequestConfig = {}
): Promise<AxiosResponse<T>> => {
  // Default headers with API key
  const defaultHeaders = {
    'Accept': 'application/json',
    'X-API-Key': API_KEY,
  };

  // Combine default config with custom config
  const config: AxiosRequestConfig = {
    method: 'GET',
    url,
    params,
    headers: {
      ...defaultHeaders,
      ...(customConfig.headers || {}),
    },
    ...customConfig,
  };

  try {
    return await axiosInstance(config);
  } catch (error) {
    console.error(`GET request to ${url} failed:, error`);
    throw error;
  }
};

export { axiosInstance,get,API_KEY};