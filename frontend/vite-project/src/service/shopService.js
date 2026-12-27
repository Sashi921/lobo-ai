import { request } from "./api.js";

/**
 * Service function to register a new merchant shop and brand profile
 * @param {Object} shopData - Details of brand/shop (name, category, tagline, description, address, phone, hours, offerings)
 * @returns {Promise<Object>} Response object containing created shop data
 */
export const createShop = async (shopData) => {
  return request("/api/shops/create", {
    method: "POST",
    body: shopData
  });
};

/**
 * Service function to fetch current user's merchant shop profile
 * @returns {Promise<Object>} Response object containing shop details
 */
export const getMyShop = async () => {
  return request("/api/shops/my-shop");
};

/**
 * Service function to retrieve all public merchant shops for marketplace directory
 * @returns {Promise<Object>} Response object containing list of shops
 */
export const getAllShops = async () => {
  return request("/api/shops/all", { auth: false });
};

/**
 * Service function to update shop information and offerings
 * @param {Object} updateData - Updated fields for the shop
 * @returns {Promise<Object>} Response object containing updated shop profile
 */
export const updateShop = async (updateData) => {
  return request("/api/shops/update", {
    method: "PUT",
    body: updateData
  });
};
