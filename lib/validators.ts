import { z } from "zod";

export const pakistanPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+92|0092|0)3[0-9]{9}$/, "Enter a valid Pakistani mobile number.");

export const productQuerySchema = z.object({
  category: z.string().trim().max(80).optional(),
  search: z.string().trim().max(100).optional(),
  featured: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(48).default(24),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  customerPhone: pakistanPhoneSchema,
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  textMarketingOptIn: z.boolean().default(false),
  shippingAddress: z.string().trim().min(8).max(500),
  city: z.string().trim().min(2).max(80),
  province: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(20).optional(),
  customerNotes: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(["COD", "JAZZCASH", "BANK_TRANSFER"]),
  items: z.array(z.object({
    variantSku: z.string().min(2).max(100),
    quantity: z.number().int().min(1).max(10),
  })).min(1).max(30),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(190),
  password: z.string().min(12).max(200),
});


export const customerLoginSchema = z.object({
  email: z.string().trim().email().max(190),
  password: z.string().min(12).max(200),
});

export const customerRegisterSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(190),
  phone: pakistanPhoneSchema,
  password: z.string().min(12).max(200),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED"]),
  note: z.string().trim().max(1000).optional(),
  courierName: z.string().trim().max(100).optional(),
  trackingNumber: z.string().trim().max(100).optional(),
});

export const productAdminSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(5000),
  sku: z.string().trim().max(80).optional(),
  // price is the customer-facing selling price; compareAtPrice is the original price.
  price: z.number().int().min(1).max(10000000),
  compareAtPrice: z.number().int().min(1).max(10000000).optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  fabric: z.string().trim().max(160).optional(),
  care: z.string().trim().max(2000).optional(),
  imageUrl: z.string().url().max(2048).refine((value) => { try { return new URL(value).hostname === "res.cloudinary.com"; } catch { return false; } }, "Product image must be hosted on Cloudinary.").optional(),
  variants: z.array(z.object({
    sku: z.string().trim().min(2).max(100),
    size: z.string().trim().max(30).optional(),
    color: z.string().trim().max(50).optional(),
    priceOverride: z.number().int().min(1).optional(),
    stockQuantity: z.number().int().min(0).max(100000).default(0),
  })).max(100).default([]),
}).superRefine((data, context) => {
  if (data.compareAtPrice !== undefined && data.compareAtPrice <= data.price) {
    context.addIssue({
      code: "custom",
      path: ["compareAtPrice"],
      message: "Regular price must be higher than the sale price.",
    });
  }
});

export const stockAdjustmentSchema = z.object({
  stockQuantity: z.number().int().min(0).max(100000),
  note: z.string().trim().max(500).optional(),
});

export const storeSettingsSchema = z.object({
  shippingFee: z.number().int().min(0).max(100000),
  freeShippingThreshold: z.number().int().min(0).max(10000000),
  ordersEnabled: z.boolean().default(false),
});
