/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as activityLogs from "../activityLogs.js";
import type * as dashboard from "../dashboard.js";
import type * as deployment from "../deployment.js";
import type * as menuCategories from "../menuCategories.js";
import type * as menuImages from "../menuImages.js";
import type * as menuItems from "../menuItems.js";
import type * as menus from "../menus.js";
import type * as ocrProcessor from "../ocrProcessor.js";
import type * as ocrUtils from "../ocrUtils.js";
import type * as subscriptions from "../subscriptions.js";
import type * as themes from "../themes.js";
import type * as userProfiles from "../userProfiles.js";
import type * as websites from "../websites.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  activityLogs: typeof activityLogs;
  dashboard: typeof dashboard;
  deployment: typeof deployment;
  menuCategories: typeof menuCategories;
  menuImages: typeof menuImages;
  menuItems: typeof menuItems;
  menus: typeof menus;
  ocrProcessor: typeof ocrProcessor;
  ocrUtils: typeof ocrUtils;
  subscriptions: typeof subscriptions;
  themes: typeof themes;
  userProfiles: typeof userProfiles;
  websites: typeof websites;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
