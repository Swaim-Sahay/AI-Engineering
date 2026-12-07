import { tool } from 'langchain';
import { z } from 'zod';
import {
  calculateBundleCost,
  checkProductStock,
  filterCatalogueProducts,
  searchProductByName,
} from '../data/catalogueData.js';

export function createShoppingTools({ products, logger = console }) {
  const searchProduct = tool(
    async ({ productName }) => {
      logger.log(`[Shopping Tool] search_product productName="${productName}"`);
      return JSON.stringify(searchProductByName(products, productName));
    },
    {
      name: 'search_product',
      description:
        'Retrieves internal store catalogue details (price in INR, category, stock, RAM) for a product by name.',
      schema: z.object({
        productName: z
          .string()
          .trim()
          .min(1)
          .describe('The product name to look up in the store catalogue, e.g. "MacBook Air".'),
      }),
    }
  );

  const filterProducts = tool(
    async ({ category, maxPrice, minRamGB }) => {
      logger.log(
        `[Shopping Tool] filter_products category="${category}", maxPrice=${maxPrice ?? 'any'}, minRamGB=${minRamGB ?? 'any'}`
      );
      return JSON.stringify(
        filterCatalogueProducts(products, { category, maxPrice, minRamGB })
      );
    },
    {
      name: 'filter_products',
      description:
        'Filters internal store catalogue products by category ("laptop" or "accessories"), optional inclusive maxPrice in INR, and optional minRamGB.',
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1)
          .describe('Product category to filter, e.g. "laptop" or "accessories".'),
        maxPrice: z
          .number()
          .finite()
          .nonnegative()
          .optional()
          .describe('Optional inclusive maximum price in INR.'),
        minRamGB: z
          .number()
          .finite()
          .positive()
          .optional()
          .describe('Optional minimum RAM in GB (e.g. 16).'),
      }),
    }
  );

  const checkStock = tool(
    async ({ productName }) => {
      logger.log(`[Shopping Tool] check_stock productName="${productName}"`);
      return JSON.stringify(checkProductStock(products, productName));
    },
    {
      name: 'check_stock',
      description: 'Checks current internal store stock count and availability for a product.',
      schema: z.object({
        productName: z
          .string()
          .trim()
          .min(1)
          .describe('The product name to check stock for, e.g. "Dell Inspiron".'),
      }),
    }
  );

  const bundleCostTool = tool(
    async ({ items, budget }) => {
      logger.log(
        `[Shopping Tool] calculate_bundle_cost items=${JSON.stringify(items)}, budget=${budget ?? 'none'}`
      );
      return JSON.stringify(calculateBundleCost(products, items, budget));
    },
    {
      name: 'calculate_bundle_cost',
      description:
        'Calculates the combined price in INR and stock sufficiency of multiple selected store products and optionally checks against a budget.',
      schema: z.object({
        items: z
          .array(
            z.object({
              productName: z.string().trim().min(1),
              quantity: z.number().int().positive().default(1),
            })
          )
          .min(1)
          .describe('List of store products and quantities to sum.'),
        budget: z
          .number()
          .finite()
          .nonnegative()
          .optional()
          .describe('Optional total budget in INR.'),
      }),
    }
  );

  return [searchProduct, filterProducts, checkStock, bundleCostTool];
}
